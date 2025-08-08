// Demo version with mock data - no MongoDB required
const mockTargets = [
  {
    id: "1",
    title: "Write 500 words",
    description: "Creative writing practice",
    type: "daily",
    completed: false,
    streak: 5,
    category: "Creative"
  },
  {
    id: "2", 
    title: "Study for 2 hours",
    description: "Focus on JavaScript fundamentals",
    type: "daily",
    completed: true,
    streak: 12,
    category: "Learning"
  },
  {
    id: "3",
    title: "Exercise 30 minutes", 
    description: "Morning workout routine",
    type: "daily",
    completed: false,
    streak: 3,
    category: "Health"
  }
];

const mockAchievements = [
  {
    id: "1",
    title: "Week Warrior",
    description: "Completed daily goals for 7 days straight!",
    icon: "⚡",
    earned: true
  },
  {
    id: "2",
    title: "Early Bird",
    description: "Started progress tracking before 8 AM",
    icon: "🌅", 
    earned: true
  },
  {
    id: "3",
    title: "Consistency Champion",
    description: "Hit 90% weekly completion rate",
    icon: "⭐",
    earned: false
  },
  {
    id: "4",
    title: "Perfect Day",
    description: "Completed 100% of daily goals!",
    icon: "💎",
    earned: false
  }
];

const motivationalMessages = [
  "🌟 You're absolutely crushing it today! This energy is contagious!",
  "💪 Great job staying committed! Every effort counts!",
  "🔥 You're building amazing momentum! Keep this up!",
  "✨ Fantastic progress! You're showing what dedication looks like!",
  "🌱 Every small step is building something beautiful!",
  "🎯 You're hitting your stride! So proud of your consistency!",
  "🚀 Incredible work! You're building habits that will last!"
];

const getDashboard = async (req, res) => {
  try {
    // Calculate some stats
    const completedTargets = mockTargets.filter(t => t.completed).length;
    const totalTargets = mockTargets.length;
    const weeklyProgress = Math.round((completedTargets / totalTargets) * 100);
    const totalStreak = Math.max(...mockTargets.map(t => t.streak));
    
    // Get a random motivational message
    const motivationalMessage = motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];

    const dashboardData = {
      targets: mockTargets,
      achievements: mockAchievements,
      weeklyProgress,
      totalStreak,
      motivationalMessage,
      todayStats: {
        completed: completedTargets,
        total: totalTargets,
        completionRate: weeklyProgress
      },
      timestamp: new Date().toISOString(),
      message: "🎉 Dashboard loaded successfully! Your progress companion is here!"
    };

    res.json(dashboardData);
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
};

const toggleTarget = async (req, res) => {
  try {
    const { targetId } = req.params;
    
    const targetIndex = mockTargets.findIndex(t => t.id === targetId);
    if (targetIndex === -1) {
      return res.status(404).json({ error: 'Target not found' });
    }

    // Toggle completion status
    const wasCompleted = mockTargets[targetIndex].completed;
    mockTargets[targetIndex].completed = !wasCompleted;
    
    // Update streak
    if (!wasCompleted) {
      mockTargets[targetIndex].streak += 1;
    }

    // Generate encouragement message
    let encouragementMessage = '';
    
    if (!wasCompleted) { // Just completed
      const messages = [
        "🎉 Amazing! You're building incredible momentum!",
        "⭐ Fantastic work! Every completion makes you stronger!",
        "💪 You're absolutely crushing it today!",
        "🌟 Brilliant! Your dedication is truly inspiring!",
        "🔥 On fire! This is how habits are built!"
      ];
      encouragementMessage = messages[Math.floor(Math.random() * messages.length)];
    } else { // Just uncompleted
      const messages = [
        "That's okay! You can always try again! 💙",
        "No worries! Progress isn't always linear! 🌱", 
        "It's perfectly fine! Tomorrow is a fresh start! 🌅",
        "Don't worry! You're still doing amazing! 🤗",
        "All good! Every day is a new opportunity! ✨"
      ];
      encouragementMessage = messages[Math.floor(Math.random() * messages.length)];
    }

    // Calculate updated stats
    const completedTargets = mockTargets.filter(t => t.completed).length;
    const totalTargets = mockTargets.length;

    res.json({
      target: mockTargets[targetIndex],
      encouragementMessage,
      newAchievements: [], // Could add logic for new achievements
      todayStats: {
        completed: completedTargets,
        total: totalTargets,
        completionRate: Math.round((completedTargets / totalTargets) * 100)
      },
      message: "🎯 Target updated successfully!"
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