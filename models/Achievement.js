const mongoose = require('mongoose');

const achievementSchema = new mongoose.Schema({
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
  icon: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['streak', 'completion', 'consistency', 'milestone', 'special'],
    required: true
  },
  condition: {
    streakDays: Number,
    completionRate: Number,
    totalGoals: Number,
    consecutiveDays: Number,
    categorySpecific: String
  },
  earned: {
    type: Boolean,
    default: false
  },
  earnedAt: Date,
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  }
}, {
  timestamps: true
});

// Index for better query performance
achievementSchema.index({ userId: 1, earned: 1 });
achievementSchema.index({ type: 1 });

// Static method to initialize default achievements
achievementSchema.statics.initializeDefaultAchievements = async function() {
  const defaultAchievements = [
    {
      title: "First Steps",
      description: "Created your first goal!",
      icon: "🌱",
      type: "milestone",
      condition: { totalGoals: 1 }
    },
    {
      title: "3-Day Streak",
      description: "Completed daily goals for 3 days straight!",
      icon: "🔥",
      type: "streak",
      condition: { streakDays: 3 }
    },
    {
      title: "Week Warrior",
      description: "Completed daily goals for 7 days straight!",
      icon: "⚡",
      type: "streak",
      condition: { streakDays: 7 }
    },
    {
      title: "Consistency Champion",
      description: "Achieved 80% completion rate over a week!",
      icon: "⭐",
      type: "consistency",
      condition: { completionRate: 80, consecutiveDays: 7 }
    },
    {
      title: "Early Bird",
      description: "Completed goals before 8 AM!",
      icon: "🌅",
      type: "special",
      condition: {}
    },
    {
      title: "Night Owl",
      description: "Completed evening goals after 8 PM!",
      icon: "🦉",
      type: "special",
      condition: {}
    },
    {
      title: "Perfect Day",
      description: "Completed 100% of daily goals!",
      icon: "💎",
      type: "completion",
      condition: { completionRate: 100 }
    },
    {
      title: "Goal Setter",
      description: "Created 5 different goals!",
      icon: "🎯",
      type: "milestone",
      condition: { totalGoals: 5 }
    },
    {
      title: "Dedication Master",
      description: "30-day streak achieved!",
      icon: "🏆",
      type: "streak",
      condition: { streakDays: 30 }
    },
    {
      title: "Reflection Guru",
      description: "Added reflections for 7 consecutive days!",
      icon: "📝",
      type: "special",
      condition: { consecutiveDays: 7 }
    },
    {
      title: "Mood Tracker",
      description: "Tracked mood for 14 consecutive days!",
      icon: "😊",
      type: "special",
      condition: { consecutiveDays: 14 }
    },
    {
      title: "Highlight Hunter",
      description: "Added 50 daily highlights!",
      icon: "✨",
      type: "milestone",
      condition: { totalGoals: 50 }
    }
  ];

  // Check if achievements already exist
  const existingCount = await this.countDocuments();
  if (existingCount === 0) {
    await this.insertMany(defaultAchievements);
    console.log('Default achievements initialized');
  }
};

// Method to check and award achievements
achievementSchema.statics.checkAndAwardAchievements = async function(userId, stats) {
  const achievements = await this.find({ userId: userId || null, earned: false });
  const awardedAchievements = [];

  for (const achievement of achievements) {
    let shouldAward = false;

    switch (achievement.type) {
      case 'streak':
        if (stats.currentStreak >= achievement.condition.streakDays) {
          shouldAward = true;
        }
        break;
      
      case 'completion':
        if (stats.todayCompletion >= achievement.condition.completionRate) {
          shouldAward = true;
        }
        break;
      
      case 'consistency':
        if (stats.weeklyCompletion >= achievement.condition.completionRate) {
          shouldAward = true;
        }
        break;
      
      case 'milestone':
        if (stats.totalGoals >= achievement.condition.totalGoals) {
          shouldAward = true;
        }
        break;
      
      case 'special':
        // Special achievements are awarded manually based on specific actions
        break;
    }

    if (shouldAward) {
      achievement.earned = true;
      achievement.earnedAt = new Date();
      await achievement.save();
      awardedAchievements.push(achievement);
    }
  }

  return awardedAchievements;
};

module.exports = mongoose.model('Achievement', achievementSchema);