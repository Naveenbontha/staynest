const bcrypt = require('bcryptjs');
const prisma = require('../../utils/prisma');
const { paginate } = require('../../utils/paginate');
const AppError = require('../../utils/AppError');

function mapTenantToDto(tenant) {
  const rentStatus = tenant.payments && tenant.payments.some(p => p.status === 'Due') ? 'due' : 'paid';
  return {
    id: tenant.id,
    name: tenant.name,
    email: tenant.email,
    phone: tenant.phone,
    checkInDate: tenant.checkInDate,
    roomNumber: tenant.room ? tenant.room.roomNumber : null,
    bedNumber: tenant.bed ? tenant.bed.bedNumber : null,
    rentStatus,
  };
}

async function getAllTenants(query, page = 0, size = 10, sortBy = 'name', direction = 'asc') {
  const where = query
    ? {
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { email: { contains: query, mode: 'insensitive' } },
        ],
      }
    : {};

  const orderBy = { [sortBy]: direction.toLowerCase() };

  return paginate(prisma.tenant, {
    where,
    include: { room: true, bed: true, payments: true },
    page,
    size,
    orderBy,
    mapFn: mapTenantToDto,
  });
}

async function getTenantById(id) {
  const tenant = await prisma.tenant.findUnique({
    where: { id: parseInt(id) },
    include: { room: true, bed: true, payments: true },
  });

  if (!tenant) {
    throw new AppError(`Tenant not found with id: ${id}`, 404);
  }

  return mapTenantToDto(tenant);
}

async function createTenant(data) {
  // Find Room
  const room = await prisma.room.findUnique({
    where: { roomNumber: data.roomNumber },
    include: { tenants: true, beds: true },
  });

  if (!room) {
    throw new AppError(`Room not found: ${data.roomNumber}`, 404);
  }

  // Check Capacity
  const occupiedBeds = room.tenants ? room.tenants.length : 0;
  if (occupiedBeds >= room.capacity) {
    throw new AppError(`Room ${data.roomNumber} is already at full capacity`, 400);
  }

  // Find Bed
  const bed = room.beds.find(
    b => b.bedNumber.toLowerCase() === data.bedNumber.toLowerCase() && !b.occupied
  );

  if (!bed) {
    throw new AppError(`Bed ${data.bedNumber} is not vacant or not found in Room ${data.roomNumber}`, 400);
  }

  // Create/fetch role
  let role = await prisma.role.findUnique({
    where: { name: 'TENANT' },
  });
  if (!role) {
    role = await prisma.role.create({ data: { name: 'TENANT' } });
  }

  // Create/fetch user profile
  let user = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (!user) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);
    user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        roleId: role.id,
      },
    });
  }

  // Create tenant inside transactional flow
  const tenant = await prisma.$transaction(async (tx) => {
    // Mark bed occupied
    await tx.bed.update({
      where: { id: bed.id },
      data: { occupied: true },
    });

    return tx.tenant.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        checkInDate: data.checkInDate,
        userId: user.id,
        roomId: room.id,
        bedId: bed.id,
      },
      include: { room: true, bed: true, payments: true },
    });
  });

  return mapTenantToDto(tenant);
}

async function updateTenant(id, data) {
  const tenantId = parseInt(id);
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
    include: { room: true, bed: true },
  });

  if (!tenant) {
    throw new AppError(`Tenant not found with id: ${id}`, 404);
  }

  let finalRoomId = tenant.roomId;
  let finalBedId = tenant.bedId;

  // Check if room/bed needs re-mapping
  if (tenant.room.roomNumber !== data.roomNumber || tenant.bed.bedNumber.toLowerCase() !== data.bedNumber.toLowerCase()) {
    // Release old bed
    if (tenant.bedId) {
      await prisma.bed.update({
        where: { id: tenant.bedId },
        data: { occupied: false },
      });
    }

    // Claim new bed
    const newRoom = await prisma.room.findUnique({
      where: { roomNumber: data.roomNumber },
      include: { beds: true },
    });

    if (!newRoom) {
      throw new AppError(`Room not found: ${data.roomNumber}`, 404);
    }

    const newBed = newRoom.beds.find(
      b => b.bedNumber.toLowerCase() === data.bedNumber.toLowerCase() && !b.occupied
    );

    if (!newBed) {
      throw new AppError(`Bed ${data.bedNumber} is not available in room ${data.roomNumber}`, 400);
    }

    await prisma.bed.update({
      where: { id: newBed.id },
      data: { occupied: true },
    });

    finalRoomId = newRoom.id;
    finalBedId = newBed.id;
  }

  const updated = await prisma.tenant.update({
    where: { id: tenantId },
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      checkInDate: data.checkInDate,
      roomId: finalRoomId,
      bedId: finalBedId,
    },
    include: { room: true, bed: true, payments: true },
  });

  return mapTenantToDto(updated);
}

async function deleteTenant(id) {
  const tenantId = parseInt(id);
  const tenant = await prisma.tenant.findUnique({
    where: { id: tenantId },
  });

  if (!tenant) {
    throw new AppError(`Tenant not found with id: ${id}`, 404);
  }

  await prisma.$transaction(async (tx) => {
    // Release bed
    if (tenant.bedId) {
      await tx.bed.update({
        where: { id: tenant.bedId },
        data: { occupied: false },
      });
    }

    // Delete tenant
    await tx.tenant.delete({
      where: { id: tenantId },
    });

    // Delete user
    if (tenant.userId) {
      await tx.user.delete({
        where: { id: tenant.userId },
      });
    }
  });
}

module.exports = {
  getAllTenants,
  getTenantById,
  createTenant,
  updateTenant,
  deleteTenant,
  mapTenantToDto,
};
