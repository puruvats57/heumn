const Book = require('../models/Book');

// Add new book (Admin only)
exports.addBook = async (req, res) => {
  try {
    const { title, author, isbn, publicationDate, genre, totalCopies } = req.body;

    // Check if book with same ISBN already exists
    const existingBook = await Book.findOne({ isbn });
    if (existingBook) {
      return res.status(400).json({
        success: false,
        message: 'Book with this ISBN already exists'
      });
    }

    const book = await Book.create({
      title,
      author,
      isbn,
      publicationDate,
      genre,
      totalCopies,
      availableCopies: totalCopies
    });

    res.status(201).json({
      success: true,
      message: 'Book added successfully',
      data: { book }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error adding book'
    });
  }
};

// Update book (Admin only)
exports.updateBook = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, author, isbn, publicationDate, genre, totalCopies } = req.body;

    const book = await Book.findById(id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    // If totalCopies is being updated, adjust availableCopies accordingly
    let availableCopies = book.availableCopies;
    if (totalCopies !== undefined && totalCopies !== book.totalCopies) {
      const difference = totalCopies - book.totalCopies;
      availableCopies = Math.max(0, book.availableCopies + difference);
    }

    // Check ISBN uniqueness if it's being changed
    if (isbn && isbn !== book.isbn) {
      const existingBook = await Book.findOne({ isbn });
      if (existingBook) {
        return res.status(400).json({
          success: false,
          message: 'Book with this ISBN already exists'
        });
      }
    }

    const updatedBook = await Book.findByIdAndUpdate(
      id,
      {
        title,
        author,
        isbn,
        publicationDate,
        genre,
        totalCopies,
        availableCopies
      },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Book updated successfully',
      data: { book: updatedBook }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error updating book'
    });
  }
};

// Delete book (Admin only)
exports.deleteBook = async (req, res) => {
  try {
    const { id } = req.params;

    const book = await Book.findById(id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    // Check if book has active borrows
    const Borrow = require('../models/Borrow');
    const activeBorrows = await Borrow.countDocuments({ 
      book: id, 
      status: 'Borrowed' 
    });

    if (activeBorrows > 0) {
      return res.status(400).json({
        success: false,
        message: `Cannot delete book. There are ${activeBorrows} active borrow(s).`
      });
    }

    await Book.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Book deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error deleting book'
    });
  }
};

// List books with pagination and filtering
exports.listBooks = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = {};
    if (req.query.genre) {
      filter.genre = { $regex: req.query.genre, $options: 'i' };
    }
    if (req.query.author) {
      filter.author = { $regex: req.query.author, $options: 'i' };
    }
    if (req.query.title) {
      filter.title = { $regex: req.query.title, $options: 'i' };
    }

    // Get total count for pagination
    const total = await Book.countDocuments(filter);

    // Get books
    const books = await Book.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      success: true,
      data: {
        books,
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
      message: error.message || 'Error fetching books'
    });
  }
};

// Get single book by ID
exports.getBook = async (req, res) => {
  try {
    const { id } = req.params;
    const book = await Book.findById(id);

    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    res.json({
      success: true,
      data: { book }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error fetching book'
    });
  }
};

