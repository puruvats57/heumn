const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authenticate } = require('../middleware/auth');

// All authenticated users can access reports
router.get('/most-borrowed', authenticate, reportController.mostBorrowedBooks);
router.get('/active-members', authenticate, reportController.activeMembers);
router.get('/book-availability', authenticate, reportController.bookAvailability);

module.exports = router;

