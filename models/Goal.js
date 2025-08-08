const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    required: true,
    enum: ['daily', 'weekly', 'monthly'],
    default: 'daily'
  },
  category: {
    type: String,
    required: true,
    enum: ['Creative', 'Learning', 'Health', 'Work', 'Personal', 'Social'],
    default: 'Personal'
  },
  target: {
    type: String,
    required: true,
    trim: true
  },
  streak: {
    type: Number,
    default: 0
  },
  bestStreak: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  },
  completionHistory: [{
    date: {
      type: Date,
      required: true
    },
    completed: {
      type: Boolean,
      required: true
    },
    notes: String
  }],
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    // For now, we'll make this optional since we don't have user auth yet
    required: false
  }
}, {
  timestamps: true
});

// Index for better query performance
goalSchema.index({ userId: 1, isActive: 1 });
goalSchema.index({ type: 1 });
goalSchema.index({ category: 1 });

// Virtual for completion rate
goalSchema.virtual('completionRate').get(function() {
  if (this.completionHistory.length === 0) return 0;
  const completed = this.completionHistory.filter(h => h.completed).length;
  return Math.round((completed / this.completionHistory.length) * 100);
});

// Method to update streak
goalSchema.methods.updateStreak = function(completed, date = new Date()) {
  if (completed) {
    this.streak += 1;
    if (this.streak > this.bestStreak) {
      this.bestStreak = this.streak;
    }
  } else {
    this.streak = 0;
  }
  
  // Add to completion history
  const existingEntry = this.completionHistory.find(
    h => h.date.toDateString() === date.toDateString()
  );
  
  if (existingEntry) {
    existingEntry.completed = completed;
  } else {
    this.completionHistory.push({
      date: date,
      completed: completed
    });
  }
  
  return this.save();
};

module.exports = mongoose.model('Goal', goalSchema);