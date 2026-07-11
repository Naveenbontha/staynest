const { body } = require('express-validator');

const inventoryRequestValidator = [
  body('name')
    .notEmpty().withMessage('Name is required'),
  body('quantity')
    .notEmpty().withMessage('Quantity is required')
    .isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('condition')
    .notEmpty().withMessage('Condition is required')
    .isIn(['Excellent', 'Good', 'Fair', 'Needs Replacement']).withMessage('Invalid condition'),
  body('roomNumber')
    .notEmpty().withMessage('Room number is required'),
];

module.exports = { inventoryRequestValidator };
