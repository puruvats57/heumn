const mongoose = require('mongoose');

const borrowSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  book: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Book',
    required: [true, 'Book is required']
  },
  borrowDate: {
    type: Date,
    default: Date.now,
    required: true
  },
  returnDate: {
    type: Date,
    default: null
  },
  status: {
    type: String,
    enum: ['Borrowed', 'Returned'],
    default: 'Borrowed'
  }
}, {
  timestamps: true
});

// Index for better query performance
borrowSchema.index({ user: 1, status: 1 });
borrowSchema.index({ book: 1, status: 1 });
borrowSchema.index({ borrowDate: -1 });

// Prevent duplicate active borrows
borrowSchema.index({ user: 1, book: 1, status: 1 }, { 
  unique: true, 
  partialFilterExpression: { status: 'Borrowed' } 
});

module.exports = mongoose.model('Borrow', borrowSchema);

