const mongoose = require('mongoose');

const searchHistorySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },
  query: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    name: String,
    lat: { type: Number, index: true },
    lon: { type: Number, index: true },
    country: String,
    state: String
  },
  ipAddress: String,
  userAgent: String,
  searchedAt: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true
});

searchHistorySchema.index({ userId: 1, searchedAt: -1 });
searchHistorySchema.index({ query: 1, searchedAt: -1 });

module.exports = mongoose.model('SearchHistory', searchHistorySchema);
