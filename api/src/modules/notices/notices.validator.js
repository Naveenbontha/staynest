const { body } = require('express-validator');

const noticeRequestValidator = [
  body('title')
    .notEmpty().withMessage('Title is required'),
  body('content')
    .notEmpty().withMessage('Content is required'),
  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn(['maintenance', 'event', 'info', 'alert']).withMessage('Invalid category'),
];

module.exports = { noticeRequestValidator };
