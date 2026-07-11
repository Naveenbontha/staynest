const AppError = require('../utils/AppError');

/**
 * Global Express Error Handling Middleware.
 * Replicates Spring Boot's GlobalExceptionHandler response format.
 */
function errorHandler(err, req, res, next) {
  const status = err.statusCode || 500;
  const errorName = err.name === 'AppError' ? (status === 404 ? 'Not Found' : 'Bad Request') : 'Internal Server Error';

  res.status(status).json({
    timestamp: new Date().toISOString(),
    status,
    error: errorName,
    message: err.message || 'An unexpected error occurred',
    path: req.originalUrl,
  });
}

module.exports = errorHandler;
