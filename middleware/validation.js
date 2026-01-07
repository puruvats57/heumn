const { body, validationResult } = require('express-validator');

// Validation error handler
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

// User registration validation
const validateRegister = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email'),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  handleValidationErrors
];

// User login validation
const validateLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email'),
  body('password')
    .notEmpty().withMessage('Password is required'),
  handleValidationErrors
];

// Book creation/update validation
const validateBook = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required'),
  body('author')
    .trim()
    .notEmpty().withMessage('Author is required'),
  body('isbn')
    .trim()
    .notEmpty().withMessage('ISBN is required'),
  body('publicationDate')
    .notEmpty().withMessage('Publication date is required')
    .isISO8601().withMessage('Publication date must be a valid date'),
  body('genre')
    .trim()
    .notEmpty().withMessage('Genre is required'),
  body('totalCopies')
    .notEmpty().withMessage('Total copies is required')
    .isInt({ min: 1 }).withMessage('Total copies must be a positive integer'),
  handleValidationErrors
];

module.exports = {
  validateRegister,
  validateLogin,
  validateBook,
  handleValidationErrors
};

