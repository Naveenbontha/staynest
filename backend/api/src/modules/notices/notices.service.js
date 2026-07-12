const prisma = require('../../utils/prisma');
const { paginate } = require('../../utils/paginate');
const AppError = require('../../utils/AppError');

function formatCurrentDate() {
  const date = new Date();
  const day = String(date.getDate()).padStart(2, '0');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

async function getAllNotices(category, page = 0, size = 10, sortBy = 'date', direction = 'desc') {
  const where = category ? { category: { equals: category, mode: 'insensitive' } } : {};
  const orderBy = { [sortBy]: direction.toLowerCase() };

  return paginate(prisma.notice, {
    where,
    page,
    size,
    orderBy,
  });
}

async function getNoticeById(id) {
  const notice = await prisma.notice.findUnique({
    where: { id: parseInt(id) },
  });

  if (!notice) {
    throw new AppError(`Notice announcement not found with id: ${id}`, 404);
  }

  return notice;
}

async function createNotice(data) {
  return prisma.notice.create({
    data: {
      title: data.title,
      content: data.content,
      category: data.category,
      date: formatCurrentDate(),
    },
  });
}

async function updateNotice(id, data) {
  const noticeId = parseInt(id);
  const existing = await prisma.notice.findUnique({
    where: { id: noticeId },
  });

  if (!existing) {
    throw new AppError(`Notice not found with id: ${id}`, 404);
  }

  return prisma.notice.update({
    where: { id: noticeId },
    data: {
      title: data.title,
      content: data.content,
      category: data.category,
    },
  });
}

async function deleteNotice(id) {
  const noticeId = parseInt(id);
  const existing = await prisma.notice.findUnique({
    where: { id: noticeId },
  });

  if (!existing) {
    throw new AppError(`Notice announcement not found with id: ${id}`, 404);
  }

  await prisma.notice.delete({
    where: { id: noticeId },
  });
}

module.exports = {
  getAllNotices,
  getNoticeById,
  createNotice,
  updateNotice,
  deleteNotice,
};
