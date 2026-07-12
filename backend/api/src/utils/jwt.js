const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'staynest-secret-key-default-12345-fortress';
const JWT_EXPIRATION = parseInt(process.env.JWT_EXPIRATION) || 86400000; // 1 day in ms

/**
 * Generate a JWT token for a user.
 * @param {string} email  - User email (becomes the JWT subject)
 * @param {string} role   - User role name (ADMIN, TENANT, WORKER, etc.)
 * @returns {string} Signed JWT token
 */
function generateToken(email, role) {
  return jwt.sign(
    { role },
    JWT_SECRET,
    {
      subject: email,
      expiresIn: Math.floor(JWT_EXPIRATION / 1000), // jwt lib uses seconds
      algorithm: 'HS512',
    }
  );
}

/**
 * Verify and decode a JWT token.
 * @param {string} token - The JWT to verify
 * @returns {object} Decoded payload
 * @throws {JsonWebTokenError} If token is invalid or expired
 */
function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET, { algorithms: ['HS512'] });
}

/**
 * Extract the username (subject) from a token.
 * @param {string} token
 * @returns {string} Username/email
 */
function getUsernameFromToken(token) {
  const decoded = verifyToken(token);
  return decoded.sub;
}

module.exports = { generateToken, verifyToken, getUsernameFromToken };
