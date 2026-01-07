const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');
const { validateBook } = require('../middleware/validation');

// Public routes (authenticated users can view)
router.get('/', authenticate, bookController.listBooks);
router.get('/:id', authenticate, bookController.getBook);

// Admin only routes
router.post('/', authenticate, authorizeAdmin, validateBook, bookController.addBook);
router.put('/:id', authenticate, authorizeAdmin, validateBook, bookController.updateBook);
router.delete('/:id', authenticate, authorizeAdmin, bookController.deleteBook);

module.exports = router;

