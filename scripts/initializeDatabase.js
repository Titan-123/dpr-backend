const mongoose = require('mongoose');
const Goal = require('../models/Goal');
const Achievement = require('../models/Achievement');
const DayEntry = require('../models/DayEntry');
require('dotenv').config();

const initializeDatabase = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/dpr-app', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Connected to MongoDB');

    // Initialize default achievements
    console.log('Initializing achievements...');
    await Achievement.initializeDefaultAchievements();

    // Create sample goals if none exist
    const existingGoals = await Goal.countDocuments();
    if (existingGoals === 0) {
      console.log('Creating sample goals...');
      
      const sampleGoals = [
        {
          title: "Write 500 words",
          description: "Creative writing practice to develop my storytelling skills",
          type: "daily",
          category: "Creative",
          target: "500 words",
          streak: 3,
          bestStreak: 7,
          isActive: true
        },
        {
          title: "Study programming",
          description: "Focus on JavaScript fundamentals and practice coding challenges",
          type: "daily",
          category: "Learning",
          target: "2 hours",
          streak: 5,
          bestStreak: 12,
          isActive: true
        },
        {
          title: "Exercise routine",
          description: "Morning workout to stay healthy and energized",
          type: "daily",
          category: "Health",
          target: "30 minutes",
          streak: 2,
          bestStreak: 15,
          isActive: true
        },
        {
          title: "Read books",
          description: "Expand knowledge and enjoy fiction",
          type: "weekly",
          category: "Learning",
          target: "3 books per month",
          streak: 1,
          bestStreak: 4,
          isActive: true
        }
      ];

      await Goal.insertMany(sampleGoals);
      console.log('Sample goals created');

      // Create sample day entries for the past few days
      console.log('Creating sample day entries...');
      const goals = await Goal.find({ isActive: true });
      
      for (let i = 0; i < 5; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        date.setHours(0, 0, 0, 0);

        const dayEntry = new DayEntry({
          date: date,
          targets: goals.map(goal => ({
            goalId: goal._id,
            title: goal.title,
            category: goal.category,
            completed: Math.random() > 0.3, // 70% chance of completion
            completedAt: Math.random() > 0.3 ? new Date(date.getTime() + Math.random() * 24 * 60 * 60 * 1000) : null
          })),
          mood: ['excellent', 'good', 'okay', 'difficult'][Math.floor(Math.random() * 4)],
          reflection: i === 0 ? "Today was productive! Feeling great about my progress." : 
                     i === 1 ? "Good day overall. Had some challenges but pushed through." :
                     i === 2 ? "Steady progress. Building good habits day by day." :
                     i === 3 ? "Amazing day! Everything clicked into place." :
                     "Reflective day. Learning and growing.",
          highlights: i === 0 ? [
            { text: "Completed all morning tasks", createdAt: new Date() },
            { text: "Had a breakthrough moment", createdAt: new Date() }
          ] : [
            { text: "Made good progress on goals", createdAt: new Date() }
          ]
        });

        // Generate motivational message
        const stats = dayEntry.completionStats;
        dayEntry.motivationalMessage = DayEntry.getMotivationalMessage(stats.completionRate, dayEntry.mood);

        await dayEntry.save();
      }
      
      console.log('Sample day entries created');
    }

    console.log('Database initialization completed successfully!');
    console.log('\n🎉 Your DPR app is ready to go!');
    console.log('🌟 Sample data has been created to help you get started');
    console.log('💪 Start tracking your progress and building amazing habits!');
    
  } catch (error) {
    console.error('Database initialization error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
};

// Run the initialization
if (require.main === module) {
  initializeDatabase();
}

module.exports = initializeDatabase;