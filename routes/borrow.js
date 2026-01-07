const express = require('express');
const router = express.Router();
const borrowController = require('../controllers/borrowController');
const { authenticate, authorizeMember } = require('../middleware/auth');
const { body } = require('express-validator');
const { handleValidationErrors } = require('../middleware/validation');

// Validation for borrow
const validateBorrow = [
  body('bookId')
    .notEmpty().withMessage('Book ID is required')
    .isMongoId().withMessage('Invalid book ID'),
  handleValidationErrors
];

// Validation for return
const validateReturn = [
  body('borrowId')
    .notEmpty().withMessage('Borrow ID is required')
    .isMongoId().withMessage('Invalid borrow ID'),
  handleValidationErrors
];

// Member only routes
router.post('/borrow', authenticate, authorizeMember, validateBorrow, borrowController.borrowBook);
router.post('/return', authenticate, authorizeMember, validateReturn, borrowController.returnBook);
router.get('/history', authenticate, authorizeMember, borrowController.getBorrowHistory);

module.exports = router;

