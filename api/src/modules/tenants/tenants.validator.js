const { body } = require('express-validator');

const tenantRequestValidator = [
  body('name')
    .notEmpty().withMessage('Name is required'),
  body('email')
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Must be a valid email address'),
  body('phone')
    .notEmpty().withMessage('Phone is required'),
  body('checkInDate')
    .notEmpty().withMessage('Check-in date is required'),
  body('roomNumber')
    .notEmpty().withMessage('Room number is required'),
  body('bedNumber')
    .notEmpty().withMessage('Bed number is required'),
];

module.exports = { tenantRequestValidator };
