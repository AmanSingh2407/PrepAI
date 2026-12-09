const mongoose = require('mongoose');

const CodingResultSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  problemTitle: {
    type: String,
    required: true
  },
  language: {
    type: String,
    required: true
  },
  code: {
    type: String,
    required: true
  },
  output: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['run', 'submitted', 'accepted', 'wrong_answer'],
    default: 'run'
  },
  score: {
    type: Number,
    default: 0
  },
  role: {
    type: String,
    default: ''
  },
  difficulty: {
    type: String,
    default: ''
  },
  completedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// 🔥 INDEXES FOR PERFORMANCE
// Most common: Get user's coding history sorted by date
CodingResultSchema.index({ user: 1, completedAt: -1 });

// For analytics by language proficiency
CodingResultSchema.index({ user: 1, language: 1, completedAt: -1 });

// For accepted solutions filtering
CodingResultSchema.index({ user: 1, status: 1, completedAt: -1 });

// For role/difficulty analysis
CodingResultSchema.index({ user: 1, role: 1, difficulty: 1 });

module.exports = mongoose.model('CodingResult', CodingResultSchema);
