const mongoose = require('mongoose');

const dayEntrySchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
    unique: true
  },
  targets: [{
    goalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Goal',
      required: true
    },
    title: {
      type: String,
      required: true
    },
    category: {
      type: String,
      required: true
    },
    completed: {
      type: Boolean,
      default: false
    },
    completedAt: Date,
    notes: String
  }],
  reflection: {
    type: String,
    trim: true
  },
  mood: {
    type: String,
    enum: ['excellent', 'good', 'okay', 'difficult', 'challenging'],
    default: 'okay'
  },
  highlights: [{
    text: {
      type: String,
      required: true,
      trim: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  motivationalMessage: {
    type: String,
    trim: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Optional for now since we don't have user auth
  }
}, {
  timestamps: true
});

// Index for better query performance
dayEntrySchema.index({ date: 1 });
dayEntrySchema.index({ userId: 1, date: -1 });

// Virtual for completion stats
dayEntrySchema.virtual('completionStats').get(function() {
  const total = this.targets.length;
  const completed = this.targets.filter(t => t.completed).length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
  
  return {
    completed,
    total,
    completionRate
  };
});

// Method to add a highlight
dayEntrySchema.methods.addHighlight = function(text) {
  this.highlights.push({ text });
  return this.save();
};

// Method to update mood
dayEntrySchema.methods.updateMood = function(mood) {
  this.mood = mood;
  return this.save();
};

// Method to save reflection
dayEntrySchema.methods.saveReflection = function(reflection) {
  this.reflection = reflection;
  return this.save();
};

// Static method to get or create day entry
dayEntrySchema.statics.getOrCreateDayEntry = async function(date) {
  const dateObj = new Date(date);
  dateObj.setHours(0, 0, 0, 0); // Normalize to start of day
  
  let dayEntry = await this.findOne({ date: dateObj });
  
  if (!dayEntry) {
    dayEntry = new this({
      date: dateObj,
      targets: [],
      highlights: []
    });
    await dayEntry.save();
  }
  
  return dayEntry;
};

// Static method to get motivational message based on completion
dayEntrySchema.statics.getMotivationalMessage = function(completionRate, mood) {
  const messages = {
    excellent: {
      high: [
        "🌟 You're absolutely crushing it today! This energy is contagious!",
        "✨ What an amazing day! You're showing what dedication looks like!",
        "🚀 Incredible work! You're building momentum that will carry you far!"
      ],
      medium: [
        "😊 Great job today! You're making steady progress and it shows!",
        "👏 Nice work! Every step forward is worth celebrating!",
        "🌱 You're growing stronger every day. Keep this up!"
      ],
      low: [
        "💪 Even on tough days, you're still showing up. That's courage!",
        "🌈 Tomorrow is a fresh start. You've got this!",
        "💝 Be gentle with yourself. Progress isn't always linear."
      ]
    },
    good: {
      high: [
        "🎉 Fantastic progress today! You're building great habits!",
        "⭐ Well done! Your consistency is really paying off!",
        "🔥 You're on fire! Keep this momentum going!"
      ],
      medium: [
        "👍 Solid work today! You're making meaningful progress!",
        "🌟 Good job staying committed! Every effort counts!",
        "💫 You're doing great! Keep building on this foundation!"
      ],
      low: [
        "🤗 It's okay to have slower days. You're still moving forward!",
        "🌱 Small steps still lead to big changes. Keep going!",
        "💛 Be proud of what you did accomplish today!"
      ]
    },
    okay: {
      high: [
        "🎊 Amazing turnaround! You turned an okay day into a great one!",
        "✨ Look at you go! Sometimes we surprise ourselves!",
        "🌟 What a comeback! You proved you can push through anything!"
      ],
      medium: [
        "👌 Steady progress! You're staying consistent even when it's hard!",
        "🌿 You're doing just fine! Consistency beats perfection!",
        "💚 Good work pushing through! Every day matters!"
      ],
      low: [
        "🤝 Some days are just okay, and that's perfectly fine!",
        "🌙 Rest is part of growth. Tomorrow is a new opportunity!",
        "💙 You showed up, and that's what matters most!"
      ]
    },
    difficult: {
      high: [
        "🦋 Incredible! You transformed a difficult day into success!",
        "💎 You turned pressure into diamonds! What resilience!",
        "🌅 Amazing comeback! You're stronger than you know!"
      ],
      medium: [
        "🌈 You pushed through a tough day! That takes real strength!",
        "🛡️ Your perseverance is inspiring! You didn't give up!",
        "💪 Difficult days make us stronger. You're proving that!"
      ],
      low: [
        "🤗 Tough days are part of the journey. You're not alone in this!",
        "🌱 Even small progress on hard days is worth celebrating!",
        "💝 Be extra kind to yourself today. You're doing your best!"
      ]
    },
    challenging: {
      high: [
        "🏆 Unbelievable! You conquered a challenging day like a champion!",
        "⚡ You turned challenge into triumph! What an inspiration!",
        "🎯 Wow! You hit your targets even when things were tough!"
      ],
      medium: [
        "🛡️ You faced challenges head-on! That's true courage!",
        "🌟 Your determination shines through even on hard days!",
        "💫 Challenging days reveal our true strength. You've got it!"
      ],
      low: [
        "🌙 Challenging days test us. You're learning and growing!",
        "💙 It's okay to struggle sometimes. You're human and that's beautiful!",
        "🤗 Tomorrow brings new possibilities. Rest and recharge!"
      ]
    }
  };

  const moodMessages = messages[mood] || messages.okay;
  let levelMessages;
  
  if (completionRate >= 80) levelMessages = moodMessages.high;
  else if (completionRate >= 50) levelMessages = moodMessages.medium;
  else levelMessages = moodMessages.low;
  
  return levelMessages[Math.floor(Math.random() * levelMessages.length)];
};

module.exports = mongoose.model('DayEntry', dayEntrySchema);