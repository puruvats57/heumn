const Borrow = require('../models/Borrow');
const Book = require('../models/Book');

// Borrow a book (Member only)
exports.borrowBook = async (req, res) => {
  try {
    const { bookId } = req.body;
    const userId = req.user._id;

    // Check if book exists
    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    // Check if book is available
    if (book.availableCopies <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Book is not available. All copies are currently borrowed.'
      });
    }

    // Check if user already has this book borrowed
    const existingBorrow = await Borrow.findOne({
      user: userId,
      book: bookId,
      status: 'Borrowed'
    });

    if (existingBorrow) {
      return res.status(400).json({
        success: false,
        message: 'You have already borrowed this book'
      });
    }

    // Create borrow record
    const borrow = await Borrow.create({
      user: userId,
      book: bookId,
      borrowDate: new Date(),
      status: 'Borrowed'
    });

    // Decrease available copies
    book.availableCopies -= 1;
    await book.save();

    // Populate book and user details
    await borrow.populate('book', 'title author isbn');
    await borrow.populate('user', 'name email');

    res.status(201).json({
      success: true,
      message: 'Book borrowed successfully',
      data: { borrow }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error borrowing book'
    });
  }
};

// Return a book (Member only)
exports.returnBook = async (req, res) => {
  try {
    const { borrowId } = req.body;
    const userId = req.user._id;

    // Find the borrow record
    const borrow = await Borrow.findOne({
      _id: borrowId,
      user: userId,
      status: 'Borrowed'
    });

    if (!borrow) {
      return res.status(404).json({
        success: false,
        message: 'Borrow record not found or book already returned'
      });
    }

    // Update borrow record
    borrow.returnDate = new Date();
    borrow.status = 'Returned';
    await borrow.save();

    // Increase available copies
    const book = await Book.findById(borrow.book);
    if (book) {
      book.availableCopies = Math.min(
        book.availableCopies + 1,
        book.totalCopies
      );
      await book.save();
    }

    // Populate book and user details
    await borrow.populate('book', 'title author isbn');
    await borrow.populate('user', 'name email');

    res.json({
      success: true,
      message: 'Book returned successfully',
      data: { borrow }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error returning book'
    });
  }
};

// Get borrowing history (Member only)
exports.getBorrowHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const status = req.query.status; // Optional: 'Borrowed' or 'Returned'

    // Build filter
    const filter = { user: userId };
    if (status) {
      filter.status = status;
    }

    // Get total count
    const total = await Borrow.countDocuments(filter);

    // Get borrow records
    const borrows = await Borrow.find(filter)
      .populate('book', 'title author isbn genre')
      .sort({ borrowDate: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      success: true,
      data: {
        borrows,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching borrow history'
    });
  }
};

