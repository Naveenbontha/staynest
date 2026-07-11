const prisma = require('../../utils/prisma');
const { paginate } = require('../../utils/paginate');
const AppError = require('../../utils/AppError');
const crypto = require('crypto');

function formatCurrentDate() {
  const date = new Date();
  const day = String(date.getDate()).padStart(2, '0');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

function formatCurrentTime() {
  const date = new Date();
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'
  const hoursStr = String(hours).padStart(2, '0');
  return `${hoursStr}:${minutes} ${ampm}`;
}

async function getAllVisitors(query, page = 0, size = 10, sortBy = 'date', direction = 'desc') {
  const where = query ? { name: { contains: query, mode: 'insensitive' } } : {};
  const orderBy = { [sortBy]: direction.toLowerCase() };

  return paginate(prisma.visitor, {
    where,
    page,
    size,
    orderBy,
  });
}

async function getVisitorById(id) {
  const visitor = await prisma.visitor.findUnique({
    where: { id: parseInt(id) },
  });

  if (!visitor) {
    throw new AppError(`Visitor entry not found with id: ${id}`, 404);
  }

  return visitor;
}

async function createVisitor(data) {
  const qrSuffix = crypto.randomBytes(4).toString('hex').toUpperCase();
  const qrCodeText = `STAYNEST-PASS-${qrSuffix}`;

  return prisma.visitor.create({
    data: {
      name: data.name,
      phone: data.phone,
      purpose: data.purpose,
      roomNumber: data.roomNumber,
      hostTenant: data.hostTenant,
      status: data.status || 'Pending',
      qrCodeText,
      date: formatCurrentDate(),
    },
  });
}

async function updateVisitor(id, data) {
  const visitorId = parseInt(id);
  const existing = await prisma.visitor.findUnique({
    where: { id: visitorId },
  });

  if (!existing) {
    throw new AppError(`Visitor entry not found with id: ${id}`, 404);
  }

  let finalStatus = data.status || existing.status;
  let finalEntryTime = existing.entryTime;
  let finalExitTime = existing.exitTime;

  // Auto stamp entry and exit times
  if (data.status) {
    const statusLower = data.status.toLowerCase();
    const oldStatusLower = existing.status.toLowerCase();

    if (statusLower === 'checked in' && oldStatusLower !== 'checked in') {
      finalEntryTime = formatCurrentTime();
    } else if (statusLower === 'checked out' && oldStatusLower !== 'checked out') {
      finalExitTime = formatCurrentTime();
    }
  }

  return prisma.visitor.update({
    where: { id: visitorId },
    data: {
      name: data.name,
      phone: data.phone,
      purpose: data.purpose,
      roomNumber: data.roomNumber,
      hostTenant: data.hostTenant,
      status: finalStatus,
      entryTime: finalEntryTime,
      exitTime: finalExitTime,
    },
  });
}

async function deleteVisitor(id) {
  const visitorId = parseInt(id);
  const visitor = await prisma.visitor.findUnique({
    where: { id: visitorId },
  });

  if (!visitor) {
    throw new AppError(`Visitor entry not found with id: ${id}`, 404);
  }

  await prisma.visitor.delete({
    where: { id: visitorId },
  });
}

module.exports = {
  getAllVisitors,
  getVisitorById,
  createVisitor,
  updateVisitor,
  deleteVisitor,
};
