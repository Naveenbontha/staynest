const prisma = require('../../utils/prisma');
const { paginate } = require('../../utils/paginate');
const AppError = require('../../utils/AppError');

function mapPaymentToDto(payment) {
  return {
    id: payment.id,
    tenantName: payment.tenant.name,
    roomNumber: payment.tenant.room ? payment.tenant.room.roomNumber : null,
    amount: payment.amount,
    dueDate: payment.dueDate,
    paidDate: payment.paidDate,
    status: payment.status,
  };
}

async function getAllPayments(status, page = 0, size = 10, sortBy = 'dueDate', direction = 'desc') {
  const where = status ? { status: { equals: status, mode: 'insensitive' } } : {};
  const orderBy = { [sortBy]: direction.toLowerCase() };

  return paginate(prisma.payment, {
    where,
    include: { tenant: { include: { room: true } } },
    page,
    size,
    orderBy,
    mapFn: mapPaymentToDto,
  });
}

async function getPaymentById(id) {
  const payment = await prisma.payment.findUnique({
    where: { id: parseInt(id) },
    include: { tenant: { include: { room: true } } },
  });

  if (!payment) {
    throw new AppError(`Payment not found with id: ${id}`, 404);
  }

  return mapPaymentToDto(payment);
}

async function createPayment(data) {
  const tenant = await prisma.tenant.findUnique({
    where: { email: data.tenantEmail },
  });

  if (!tenant) {
    throw new AppError(`Tenant not found with email: ${data.tenantEmail}`, 404);
  }

  const payment = await prisma.payment.create({
    data: {
      tenantId: tenant.id,
      amount: parseInt(data.amount),
      dueDate: data.dueDate,
      paidDate: data.paidDate || null,
      status: data.status,
    },
    include: { tenant: { include: { room: true } } },
  });

  return mapPaymentToDto(payment);
}

async function updatePayment(id, data) {
  const paymentId = parseInt(id);
  const existing = await prisma.payment.findUnique({
    where: { id: paymentId },
  });

  if (!existing) {
    throw new AppError(`Payment not found with id: ${id}`, 404);
  }

  const payment = await prisma.payment.update({
    where: { id: paymentId },
    data: {
      amount: parseInt(data.amount),
      dueDate: data.dueDate,
      paidDate: data.paidDate || null,
      status: data.status,
    },
    include: { tenant: { include: { room: true } } },
  });

  return mapPaymentToDto(payment);
}

async function deletePayment(id) {
  const paymentId = parseInt(id);
  const payment = await prisma.payment.findUnique({
    where: { id: paymentId },
  });

  if (!payment) {
    throw new AppError(`Payment not found with id: ${id}`, 404);
  }

  await prisma.payment.delete({
    where: { id: paymentId },
  });
}

module.exports = {
  getAllPayments,
  getPaymentById,
  createPayment,
  updatePayment,
  deletePayment,
  mapPaymentToDto,
};
