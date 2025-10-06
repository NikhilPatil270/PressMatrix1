const mongoose = require('mongoose');

const newspaperTypeSchema = new mongoose.Schema({
  // The name of the newspaper (e.g., "The Daily Star")
  name: {
    type: String,
    required: [true, 'Newspaper name is required'],
    unique: true,
    trim: true,
  },
  // Tracks which manufacturer created this type
  manufacturer_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
});

const NewspaperType = mongoose.model('NewspaperType', newspaperTypeSchema);

module.exports = NewspaperType;