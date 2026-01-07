const Book = require('../models/Book');
const Borrow = require('../models/Borrow');
const User = require('../models/User');

// Most borrowed books report
exports.mostBorrowedBooks = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const mostBorrowed = await Borrow.aggregate([
      {
        $match: { status: 'Returned' } // Only count returned books
      },
      {
        $group: {
          _id: '$book',
          borrowCount: { $sum: 1 }
        }
      },
      {
        $sort: { borrowCount: -1 }
      },
      {
        $limit: limit
      },
      {
        $lookup: {
          from: 'books',
          localField: '_id',
          foreignField: '_id',
          as: 'bookDetails'
        }
      },
      {
        $unwind: '$bookDetails'
      },
      {
        $project: {
          _id: 0,
          bookId: '$_id',
          title: '$bookDetails.title',
          author: '$bookDetails.author',
          isbn: '$bookDetails.isbn',
          genre: '$bookDetails.genre',
          borrowCount: 1
        }
      }
    ]);

    res.json({
      success: true,
      data: { mostBorrowedBooks: mostBorrowed }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error generating most borrowed books report'
    });
  }
};

// Most active members report
exports.activeMembers = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;

    const activeMembers = await Borrow.aggregate([
      {
        $group: {
          _id: '$user',
          borrowCount: { $sum: 1 },
          returnedCount: {
            $sum: { $cond: [{ $eq: ['$status', 'Returned'] }, 1, 0] }
          },
          activeBorrows: {
            $sum: { $cond: [{ $eq: ['$status', 'Borrowed'] }, 1, 0] }
          }
        }
      },
      {
        $sort: { borrowCount: -1 }
      },
      {
        $limit: limit
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'userDetails'
        }
      },
      {
        $unwind: '$userDetails'
      },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          name: '$userDetails.name',
          email: '$userDetails.email',
          role: '$userDetails.role',
          totalBorrows: '$borrowCount',
          returnedBooks: '$returnedCount',
          activeBorrows: '$activeBorrows'
        }
      }
    ]);

    res.json({
      success: true,
      data: { activeMembers }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error generating active members report'
    });
  }
};

// Book availability summary report
exports.bookAvailability = async (req, res) => {
  try {
    const availabilityReport = await Book.aggregate([
      {
        $group: {
          _id: null,
          totalBooks: { $sum: 1 },
          totalCopies: { $sum: '$totalCopies' },
          totalAvailableCopies: { $sum: '$availableCopies' },
          totalBorrowedCopies: {
            $sum: { $subtract: ['$totalCopies', '$availableCopies'] }
          }
        }
      },
      {
        $project: {
          _id: 0,
          totalBooks: 1,
          totalCopies: 1,
          totalAvailableCopies: 1,
          totalBorrowedCopies: 1,
          availabilityPercentage: {
            $multiply: [
              {
                $divide: [
                  '$totalAvailableCopies',
                  { $cond: [{ $eq: ['$totalCopies', 0] }, 1, '$totalCopies'] }
                ]
              },
              100
            ]
          }
        }
      }
    ]);

    // Get books by genre breakdown
    const genreBreakdown = await Book.aggregate([
      {
        $group: {
          _id: '$genre',
          totalBooks: { $sum: 1 },
          totalCopies: { $sum: '$totalCopies' },
          availableCopies: { $sum: '$availableCopies' }
        }
      },
      {
        $project: {
          _id: 0,
          genre: '$_id',
          totalBooks: 1,
          totalCopies: 1,
          availableCopies: 1,
          borrowedCopies: { $subtract: ['$totalCopies', '$availableCopies'] }
        }
      },
      {
        $sort: { totalBooks: -1 }
      }
    ]);

    // Get currently borrowed books count
    const currentlyBorrowed = await Borrow.countDocuments({ status: 'Borrowed' });

    res.json({
      success: true,
      data: {
        summary: availabilityReport[0] || {
          totalBooks: 0,
          totalCopies: 0,
          totalAvailableCopies: 0,
          totalBorrowedCopies: 0,
          availabilityPercentage: 0
        },
        currentlyBorrowed,
        genreBreakdown
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Error generating book availability report'
    });
  }
};

