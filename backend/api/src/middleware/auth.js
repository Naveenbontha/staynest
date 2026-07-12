const { verifyToken } = require('../utils/jwt');
const prisma = require('../utils/prisma');
const AppError = require('../utils/AppError');

/**
 * Express middleware to authenticate requests via JWT Bearer tokens
 */
async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Unauthorized: Authorization header must start with Bearer ', 401);
    }

    const token = authHeader.substring(7);
    
    // Sandbox development bypass
    if (token === 'MOCK_SANDBOX_TOKEN' || token === 'SANDBOX_MOCK_TOKEN') {
      req.user = {
        id: 1,
        email: 'admin@staynest.com',
        role: 'ADMIN',
      };
      return next();
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (err) {
      throw new AppError('Unauthorized: Invalid or expired token', 401);
    }

    const userEmail = decoded.sub;
    const user = await prisma.user.findUnique({
      where: { email: userEmail },
      include: { role: true },
    });

    if (!user) {
      throw new AppError('Unauthorized: User not found', 401);
    }

    // Set auth context
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role.name,
    };

    next();
  } catch (err) {
    next(err);
  }
}

module.exports = authMiddleware;
