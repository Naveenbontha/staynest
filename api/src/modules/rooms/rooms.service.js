const prisma = require('../../utils/prisma');
const { paginate } = require('../../utils/paginate');
const AppError = require('../../utils/AppError');

function mapRoomToDto(room) {
  const occupiedBeds = room.tenants ? room.tenants.length : 0;
  const vacancies = Math.max(0, room.capacity - occupiedBeds);
  let status = 'Available';
  if (occupiedBeds >= room.capacity) {
    status = 'Fully Occupied';
  } else if (occupiedBeds > 0) {
    status = 'Partially Occupied';
  }

  return {
    id: room.id,
    roomNumber: room.roomNumber,
    floorNumber: room.floor.floorNumber,
    sharingType: room.sharingType,
    capacity: room.capacity,
    rent: room.rent,
    occupiedBeds,
    vacancies,
    status,
  };
}

async function getAllRooms(query, page = 0, size = 10, sortBy = 'roomNumber', direction = 'asc') {
  const where = query ? { roomNumber: { contains: query, mode: 'insensitive' } } : {};
  const orderBy = { [sortBy]: direction.toLowerCase() };

  return paginate(prisma.room, {
    where,
    include: { floor: true, tenants: true },
    page,
    size,
    orderBy,
    mapFn: mapRoomToDto,
  });
}

async function getRoomById(id) {
  const room = await prisma.room.findUnique({
    where: { id: parseInt(id) },
    include: { floor: true, tenants: true },
  });

  if (!room) {
    throw new AppError(`Room not found with id: ${id}`, 404);
  }

  return mapRoomToDto(room);
}

async function createRoom(data) {
  // Find or create floor
  let floor = await prisma.floor.findUnique({
    where: { floorNumber: parseInt(data.floorNumber) },
  });

  if (!floor) {
    floor = await prisma.floor.create({
      data: { floorNumber: parseInt(data.floorNumber) },
    });
  }

  // Create room
  const room = await prisma.room.create({
    data: {
      roomNumber: data.roomNumber,
      floorId: floor.id,
      sharingType: data.sharingType,
      capacity: parseInt(data.capacity),
      rent: parseInt(data.rent),
    },
  });

  // Auto-generate Beds based on sharingType or capacity
  let bedCount = parseInt(data.capacity);
  const sharingLower = data.sharingType.toLowerCase();
  if (sharingLower === 'single') bedCount = 1;
  else if (sharingLower === 'double') bedCount = 2;
  else if (sharingLower === 'triple') bedCount = 3;
  else if (sharingLower === 'quad') bedCount = 4;

  const bedsData = [];
  for (let i = 0; i < bedCount; i++) {
    const bedLetter = String.fromCharCode(65 + i); // 'A', 'B', ...
    bedsData.push({
      bedNumber: `Bed ${bedLetter}`,
      roomId: room.id,
      occupied: false,
    });
  }

  await prisma.bed.createMany({
    data: bedsData,
  });

  // Fetch full room with created beds to return
  const fullRoom = await prisma.room.findUnique({
    where: { id: room.id },
    include: { floor: true, tenants: true },
  });

  return mapRoomToDto(fullRoom);
}

async function updateRoom(id, data) {
  const roomId = parseInt(id);
  const existing = await prisma.room.findUnique({
    where: { id: roomId },
  });

  if (!existing) {
    throw new AppError(`Room not found with id: ${id}`, 404);
  }

  let floor = await prisma.floor.findUnique({
    where: { floorNumber: parseInt(data.floorNumber) },
  });

  if (!floor) {
    floor = await prisma.floor.create({
      data: { floorNumber: parseInt(data.floorNumber) },
    });
  }

  const room = await prisma.room.update({
    where: { id: roomId },
    data: {
      roomNumber: data.roomNumber,
      floorId: floor.id,
      sharingType: data.sharingType,
      capacity: parseInt(data.capacity),
      rent: parseInt(data.rent),
    },
    include: { floor: true, tenants: true },
  });

  return mapRoomToDto(room);
}

async function deleteRoom(id) {
  const roomId = parseInt(id);
  const room = await prisma.room.findUnique({
    where: { id: roomId },
  });

  if (!room) {
    throw new AppError(`Room not found with id: ${id}`, 404);
  }

  await prisma.room.delete({
    where: { id: roomId },
  });
}

module.exports = {
  getAllRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
  mapRoomToDto,
};
