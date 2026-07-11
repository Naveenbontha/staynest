const { body } = require('express-validator');

const complaintRequestValidator = [
  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn(['Plumbing', 'Electrical', 'Wi-Fi', 'Furniture', 'Others']).withMessage('Invalid category'),
  body('tenantEmail')
    .notEmpty().withMessage('Tenant email is required')
    .isEmail().withMessage('Must be a valid email address'),
  body('roomNumber')
    .notEmpty().withMessage('Room number is required'),
  body('priority')
    .notEmpty().withMessage('Priority is required')
    .isIn(['Low', 'Medium', 'High']).withMessage('Invalid priority'),
  body('description')
    .notEmpty().withMessage('Description is required')
    .isLength({ max: 1000 }).withMessage('Description must be at most 1000 characters'),
];

module.exports = { complaintRequestValidator };
