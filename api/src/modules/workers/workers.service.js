const bcrypt = require('bcryptjs');
const prisma = require('../../utils/prisma');
const { paginate } = require('../../utils/paginate');
const AppError = require('../../utils/AppError');

function mapWorkerToDto(worker) {
  return {
    id: worker.id,
    name: worker.name,
    email: worker.email,
    phone: worker.phone,
    rating: worker.rating,
    completedJobs: worker.completedJobs,
    activeJobs: worker.activeJobs,
    avgCompletionTime: worker.avgCompletionTime,
  };
}

async function getAllWorkers(query, page = 0, size = 10, sortBy = 'name', direction = 'asc') {
  const where = query ? { name: { contains: query, mode: 'insensitive' } } : {};
  const orderBy = { [sortBy]: direction.toLowerCase() };

  return paginate(prisma.worker, {
    where,
    page,
    size,
    orderBy,
    mapFn: mapWorkerToDto,
  });
}

async function getWorkerById(id) {
  const worker = await prisma.worker.findUnique({
    where: { id: parseInt(id) },
  });

  if (!worker) {
    throw new AppError(`Worker not found with id: ${id}`, 404);
  }

  return mapWorkerToDto(worker);
}

async function createWorker(data) {
  let role = await prisma.role.findUnique({
    where: { name: 'WORKER' },
  });

  if (!role) {
    role = await prisma.role.create({ data: { name: 'WORKER' } });
  }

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

  const worker = await prisma.worker.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      userId: user.id,
      rating: data.rating !== undefined ? parseFloat(data.rating) : 5.0,
      completedJobs: data.completedJobs !== undefined ? parseInt(data.completedJobs) : 0,
      activeJobs: data.activeJobs !== undefined ? parseInt(data.activeJobs) : 0,
      avgCompletionTime: data.avgCompletionTime || '2.0 hrs',
    },
  });

  return mapWorkerToDto(worker);
}

async function updateWorker(id, data) {
  const workerId = parseInt(id);
  const existing = await prisma.worker.findUnique({
    where: { id: workerId },
  });

  if (!existing) {
    throw new AppError(`Worker not found with id: ${id}`, 404);
  }

  const worker = await prisma.worker.update({
    where: { id: workerId },
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      rating: data.rating !== undefined ? parseFloat(data.rating) : existing.rating,
      completedJobs: data.completedJobs !== undefined ? parseInt(data.completedJobs) : existing.completedJobs,
      activeJobs: data.activeJobs !== undefined ? parseInt(data.activeJobs) : existing.activeJobs,
      avgCompletionTime: data.avgCompletionTime || existing.avgCompletionTime,
    },
  });

  return mapWorkerToDto(worker);
}

async function deleteWorker(id) {
  const workerId = parseInt(id);
  const worker = await prisma.worker.findUnique({
    where: { id: workerId },
  });

  if (!worker) {
    throw new AppError(`Worker not found with id: ${id}`, 404);
  }

  await prisma.$transaction(async (tx) => {
    await tx.worker.delete({
      where: { id: workerId },
    });

    if (worker.userId) {
      await tx.user.delete({
        where: { id: worker.userId },
      });
    }
  });
}

module.exports = {
  getAllWorkers,
  getWorkerById,
  createWorker,
  updateWorker,
  deleteWorker,
  mapWorkerToDto,
};
