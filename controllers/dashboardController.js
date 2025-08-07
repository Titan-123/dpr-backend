const Goal = require('../models/Goal');
const DayEntry = require('../models/DayEntry');
const Achievement = require('../models/Achievement');

const getDashboard = async (req, res) => {
  try {
    // Get today's date
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get active goals
    const activeGoals = await Goal.find({ isActive: true });

    // Get or create today's day entry
    const todayEntry = await DayEntry.getOrCreateDayEntry(today);

    // Sync goals with today's targets if needed
    const existingTargetIds = todayEntry.targets.map(t => t.goalId.toString());
    const missingGoals = activeGoals.filter(goal => 
      !existingTargetIds.includes(goal._id.toString())
    );

    // Add missing goals as targets
    for (const goal of missingGoals) {
      todayEntry.targets.push({
        goalId: goal._id,
        title: goal.title,
        category: goal.category,
        completed: false
      });
    }

    if (missingGoals.length > 0) {
      await todayEntry.save();
    }

    // Format targets for response
    const targets = todayEntry.targets.map(target => {
      const goal = activeGoals.find(g => g._id.toString() === target.goalId.toString());
      return {
        id: target.goalId.toString(),
        title: target.title,
        description: goal ? goal.description : '',
        type: goal ? goal.type : 'daily',
        completed: target.completed,
        streak: goal ? goal.streak : 0
      };
    });

    // Get achievements
    const achievements = await Achievement.find({ earned: { $exists: true } })
      .sort({ earnedAt: -1 })
      .limit(10);

    // Calculate weekly progress
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const weekEntries = await DayEntry.find({
      date: { $gte: weekAgo, $lte: today }
    });

    let totalTargets = 0;
    let completedTargets = 0;

    weekEntries.forEach(entry => {
      totalTargets += entry.targets.length;
      completedTargets += entry.targets.filter(t => t.completed).length;
    });

    const weeklyProgress = totalTargets > 0 ? Math.round((completedTargets / totalTargets) * 100) : 0;

    // Calculate current streak
    let currentStreak = 0;
    const checkDate = new Date(today);
    
    while (true) {
      const dayEntry = await DayEntry.findOne({ date: checkDate });
      if (!dayEntry || dayEntry.targets.length === 0) break;
      
      const dayCompletion = dayEntry.completionStats.completionRate;
      if (dayCompletion >= 80) { // Consider 80%+ as a successful day
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    // Generate motivational message
    const todayCompletion = todayEntry.completionStats.completionRate;
    const motivationalMessage = DayEntry.getMotivationalMessage(todayCompletion, todayEntry.mood);

    res.json({
      targets,
      achievements: achievements.map(a => ({
        id: a._id.toString(),
        title: a.title,
        description: a.description,
        icon: a.icon,
        earned: a.earned
      })),
      weeklyProgress,
      totalStreak: currentStreak,
      motivationalMessage,
      todayStats: {
        completed: todayEntry.completionStats.completed,
        total: todayEntry.completionStats.total,
        completionRate: todayEntry.completionStats.completionRate
      }
    });

  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
};

const toggleTarget = async (req, res) => {
  try {
    const { targetId } = req.params;
    
    // Get today's date
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Get today's entry
    const todayEntry = await DayEntry.findOne({ date: today });
    if (!todayEntry) {
      return res.status(404).json({ error: 'Day entry not found' });
    }

    // Find the target
    const targetIndex = todayEntry.targets.findIndex(
      t => t.goalId.toString() === targetId
    );

    if (targetIndex === -1) {
      return res.status(404).json({ error: 'Target not found' });
    }

    // Toggle completion status
    const wasCompleted = todayEntry.targets[targetIndex].completed;
    todayEntry.targets[targetIndex].completed = !wasCompleted;
    todayEntry.targets[targetIndex].completedAt = !wasCompleted ? new Date() : null;

    // Save the day entry
    await todayEntry.save();

    // Update the goal's streak
    const goal = await Goal.findById(targetId);
    if (goal) {
      await goal.updateStreak(!wasCompleted, today);
    }

    // Check for new achievements
    const stats = {
      currentStreak: goal ? goal.streak : 0,
      todayCompletion: todayEntry.completionStats.completionRate,
      weeklyCompletion: 0, // Could calculate this if needed
      totalGoals: await Goal.countDocuments({ isActive: true })
    };

    const newAchievements = await Achievement.checkAndAwardAchievements(null, stats);

    // Generate encouragement message
    const completionRate = todayEntry.completionStats.completionRate;
    let encouragementMessage = '';
    
    if (!wasCompleted) { // Just completed
      const messages = [
        "🎉 Great job! You're building momentum!",
        "⭐ Well done! Every step counts!",
        "💪 You're crushing it today!",
        "🌟 Fantastic progress! Keep it up!",
        "🔥 You're on fire! Way to go!"
      ];
      encouragementMessage = messages[Math.floor(Math.random() * messages.length)];
    } else { // Just uncompleted
      const messages = [
        "That's okay! You can always try again! 💙",
        "No worries! Progress isn't always linear! 🌱",
        "It's fine! Tomorrow is a fresh start! 🌅",
        "Don't worry! You're still doing great! 🤗"
      ];
      encouragementMessage = messages[Math.floor(Math.random() * messages.length)];
    }

    const updatedTarget = {
      id: targetId,
      title: todayEntry.targets[targetIndex].title,
      completed: todayEntry.targets[targetIndex].completed,
      streak: goal ? goal.streak : 0
    };

    res.json({
      target: updatedTarget,
      encouragementMessage,
      newAchievements: newAchievements.map(a => ({
        id: a._id.toString(),
        title: a.title,
        description: a.description,
        icon: a.icon
      })),
      todayStats: {
        completed: todayEntry.completionStats.completed,
        total: todayEntry.completionStats.total,
        completionRate: todayEntry.completionStats.completionRate
      }
    });

  } catch (error) {
    console.error('Toggle target error:', error);
    res.status(500).json({ error: 'Failed to toggle target' });
  }
};

module.exports = {
  getDashboard,
  toggleTarget
};