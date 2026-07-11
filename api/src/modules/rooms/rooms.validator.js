const { body } = require('express-validator');

const roomRequestValidator = [
  body('roomNumber')
    .notEmpty().withMessage('Room number is required'),
  body('floorNumber')
    .notEmpty().withMessage('Floor number is required')
    .isInt({ min: 1, max: 5 }).withMessage('Floor number must be between 1 and 5'),
  body('sharingType')
    .notEmpty().withMessage('Sharing type is required'),
  body('capacity')
    .notEmpty().withMessage('Capacity is required')
    .isInt({ min: 1 }).withMessage('Capacity must be at least 1'),
  body('rent')
    .notEmpty().withMessage('Rent is required')
    .isInt({ min: 1 }).withMessage('Rent must be positive'),
];

module.exports = { roomRequestValidator };
