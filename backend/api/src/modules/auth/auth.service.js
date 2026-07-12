const bcrypt = require('bcryptjs');
const prisma = require('../../utils/prisma');
const { generateToken } = require('../../utils/jwt');
const AppError = require('../../utils/AppError');

async function register({ email, password, role }) {
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new AppError('Email already in use', 400);
  }

  // Find or create role
  let roleRecord = await prisma.role.findUnique({
    where: { name: role.toUpperCase() },
  });

  if (!roleRecord) {
    roleRecord = await prisma.role.create({
      data: { name: role.toUpperCase() },
    });
  }

  // Hash password using bcryptjs
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      roleId: roleRecord.id,
    },
    include: {
      role: true,
    },
  });

  const token = generateToken(user.email, user.role.name);

  return {
    token,
    email: user.email,
    role: user.role.name,
  };
}

async function login({ email, password }) {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { role: true },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Match bcrypt credentials
  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError('Invalid credentials', 400);
  }

  const token = generateToken(user.email, user.role.name);

  return {
    token,
    email: user.email,
    role: user.role.name,
  };
}

module.exports = { register, login };
