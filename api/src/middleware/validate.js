const { validationResult } = require('express-validator');

/**
 * Higher-order middleware to run express-validation rules and format errors
 * matching the Spring Boot validation handler schema.
 */
function validate(rules) {
  return [
    ...rules,
    (req, res, next) => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        const validationErrors = {};
        errors.array().forEach(err => {
          validationErrors[err.path] = err.msg;
        });

        return res.status(400).json({
          timestamp: new Date().toISOString(),
          status: 400,
          error: 'Bad Request',
          message: 'Validation failed',
          path: req.originalUrl,
          validationErrors,
        });
      }
      next();
    },
  ];
}

module.exports = validate;
