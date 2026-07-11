const { body } = require('express-validator');

const visitorRequestValidator = [
  body('name')
    .notEmpty().withMessage('Name is required'),
  body('phone')
    .notEmpty().withMessage('Phone is required'),
  body('purpose')
    .notEmpty().withMessage('Purpose is required'),
  body('roomNumber')
    .notEmpty().withMessage('Room number is required'),
  body('hostTenant')
    .notEmpty().withMessage('Host tenant is required'),
];

module.exports = { visitorRequestValidator };
