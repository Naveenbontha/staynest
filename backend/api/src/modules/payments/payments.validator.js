const { body } = require('express-validator');

const paymentRequestValidator = [
  body('tenantEmail')
    .notEmpty().withMessage('Tenant email is required')
    .isEmail().withMessage('Must be a valid email address'),
  body('amount')
    .notEmpty().withMessage('Amount is required')
    .isInt({ min: 1 }).withMessage('Amount must be positive'),
  body('dueDate')
    .notEmpty().withMessage('Due date is required'),
  body('status')
    .notEmpty().withMessage('Status is required')
    .isIn(['Paid', 'Due', 'Overdue']).withMessage('Invalid status'),
];

module.exports = { paymentRequestValidator };
