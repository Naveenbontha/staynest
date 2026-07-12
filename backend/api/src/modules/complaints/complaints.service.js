const prisma = require('../../utils/prisma');
const { paginate } = require('../../utils/paginate');
const AppError = require('../../utils/AppError');

function mapComplaintToDto(complaint) {
  return {
    id: complaint.id,
    category: complaint.category,
    tenantName: complaint.tenant.name,
    roomNumber: complaint.room.roomNumber,
    priority: complaint.priority,
    description: complaint.description,
    status: complaint.status,
    assignedWorker: complaint.assignedWorker ? complaint.assignedWorker.name : null,
    date: complaint.date,
  };
}

// Custom Date Formatter matching "dd MMM yyyy"
function formatCurrentDate() {
  const date = new Date();
  const day = String(date.getDate()).padStart(2, '0');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

async function getAllComplaints(status, page = 0, size = 10, sortBy = 'date', direction = 'desc') {
  const where = status ? { status: { equals: status, mode: 'insensitive' } } : {};
  const orderBy = { [sortBy]: direction.toLowerCase() };

  return paginate(prisma.complaint, {
    where,
    include: { tenant: true, room: true, assignedWorker: true },
    page,
    size,
    orderBy,
    mapFn: mapComplaintToDto,
  });
}

async function getComplaintById(id) {
  const complaint = await prisma.complaint.findUnique({
    where: { id: parseInt(id) },
    include: { tenant: true, room: true, assignedWorker: true },
  });

  if (!complaint) {
    throw new AppError(`Complaint ticket not found with id: ${id}`, 404);
  }

  return mapComplaintToDto(complaint);
}

async function createComplaint(data) {
  const tenant = await prisma.tenant.findUnique({
    where: { email: data.tenantEmail },
  });

  if (!tenant) {
    throw new AppError(`Tenant not found: ${data.tenantEmail}`, 404);
  }

  const room = await prisma.room.findUnique({
    where: { roomNumber: data.roomNumber },
  });

  if (!room) {
    throw new AppError(`Room not found: ${data.roomNumber}`, 404);
  }

  let worker = null;
  if (data.assignedWorkerName && data.assignedWorkerName.trim()) {
    worker = await prisma.worker.findFirst({
      where: { name: { equals: data.assignedWorkerName.trim(), mode: 'insensitive' } },
    });
  }

  const complaint = await prisma.$transaction(async (tx) => {
    if (worker) {
      await tx.worker.update({
        where: { id: worker.id },
        data: { activeJobs: { increment: 1 } },
      });
    }

    return tx.complaint.create({
      data: {
        category: data.category,
        tenantId: tenant.id,
        roomId: room.id,
        priority: data.priority,
        description: data.description,
        status: data.status || 'New',
        workerId: worker ? worker.id : null,
        date: formatCurrentDate(),
      },
      include: { tenant: true, room: true, assignedWorker: true },
    });
  });

  return mapComplaintToDto(complaint);
}

async function updateComplaint(id, data) {
  const complaintId = parseInt(id);
  const existing = await prisma.complaint.findUnique({
    where: { id: complaintId },
    include: { assignedWorker: true },
  });

  if (!existing) {
    throw new AppError(`Complaint not found with id: ${id}`, 404);
  }

  const result = await prisma.$transaction(async (tx) => {
    let finalStatus = data.status || existing.status;
    let finalWorkerId = existing.workerId;

    // Handle status change metrics
    if (data.status && data.status.toLowerCase() === 'resolved' && existing.status.toLowerCase() !== 'resolved') {
      if (existing.workerId) {
        await tx.worker.update({
          where: { id: existing.workerId },
          data: {
            activeJobs: { decrement: 1 },
            completedJobs: { increment: 1 },
          },
        });
      }
    }

    // Handle worker reassignment
    if (data.assignedWorkerName && data.assignedWorkerName.trim()) {
      const newWorker = await tx.worker.findFirst({
        where: { name: { equals: data.assignedWorkerName.trim(), mode: 'insensitive' } },
      });

      if (!newWorker) {
        throw new AppError(`Worker not found: ${data.assignedWorkerName}`, 404);
      }

      if (!existing.workerId || existing.workerId !== newWorker.id) {
        finalWorkerId = newWorker.id;
        finalStatus = 'Assigned';

        // Increment new worker
        await tx.worker.update({
          where: { id: newWorker.id },
          data: { activeJobs: { increment: 1 } },
        });

        // Decrement old worker if they weren't finished yet
        if (existing.workerId && existing.status.toLowerCase() !== 'resolved') {
          await tx.worker.update({
            where: { id: existing.workerId },
            data: { activeJobs: { decrement: 1 } },
          });
        }
      }
    }

    return tx.complaint.update({
      where: { id: complaintId },
      data: {
        category: data.category,
        priority: data.priority,
        description: data.description,
        status: finalStatus,
        workerId: finalWorkerId,
      },
      include: { tenant: true, room: true, assignedWorker: true },
    });
  });

  return mapComplaintToDto(result);
}

async function deleteComplaint(id) {
  const complaintId = parseInt(id);
  const complaint = await prisma.complaint.findUnique({
    where: { id: complaintId },
  });

  if (!complaint) {
    throw new AppError(`Complaint not found with id: ${id}`, 404);
  }

  await prisma.$transaction(async (tx) => {
    if (complaint.workerId && complaint.status.toLowerCase() !== 'resolved') {
      await tx.worker.update({
        where: { id: complaint.workerId },
        data: { activeJobs: { decrement: 1 } },
      });
    }

    await tx.complaint.delete({
      where: { id: complaintId },
    });
  });
}

module.exports = {
  getAllComplaints,
  getComplaintById,
  createComplaint,
  updateComplaint,
  deleteComplaint,
  mapComplaintToDto,
};
