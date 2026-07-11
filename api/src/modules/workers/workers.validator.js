const { body } = require('express-validator');

const workerRequestValidator = [
  body('name')
    .notEmpty().withMessage('Name is required'),
  body('email')
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Must be a valid email address'),
  body('phone')
    .notEmpty().withMessage('Phone is required'),
];

module.exports = { workerRequestValidator };
