const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  author: {
    type: String,
    required: [true, 'Author is required'],
    trim: true
  },
  isbn: {
    type: String,
    required: [true, 'ISBN is required'],
    unique: true,
    trim: true
  },
  publicationDate: {
    type: Date,
    required: [true, 'Publication date is required']
  },
  genre: {
    type: String,
    required: [true, 'Genre is required'],
    trim: true
  },
  totalCopies: {
    type: Number,
    required: [true, 'Total copies is required'],
    min: [0, 'Total copies cannot be negative']
  },
  availableCopies: {
    type: Number,
    required: [true, 'Available copies is required'],
    min: [0, 'Available copies cannot be negative']
  }
}, {
  timestamps: true
});

// Index for better query performance
bookSchema.index({ title: 1, author: 1 });
bookSchema.index({ genre: 1 });
bookSchema.index({ isbn: 1 });

// Virtual to check if book is available
bookSchema.virtual('isAvailable').get(function() {
  return this.availableCopies > 0;
});

module.exports = mongoose.model('Book', bookSchema);

