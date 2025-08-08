// Demo version with mock data - no MongoDB required
let mockGoals = [
  {
    id: "1",
    title: "Write 500 words",
    description: "Creative writing practice to develop my storytelling skills",
    type: "daily",
    category: "Creative",
    target: "500 words",
    streak: 5,
    bestStreak: 12,
    isActive: true,
    createdAt: "2024-01-01T00:00:00Z",
    completionRate: 85
  },
  {
    id: "2",
    title: "Study programming",
    description: "Focus on JavaScript fundamentals and practice coding challenges",
    type: "daily", 
    category: "Learning",
    target: "2 hours",
    streak: 12,
    bestStreak: 18,
    isActive: true,
    createdAt: "2024-01-02T00:00:00Z",
    completionRate: 92
  },
  {
    id: "3",
    title: "Exercise routine",
    description: "Morning workout to stay healthy and energized",
    type: "daily",
    category: "Health", 
    target: "30 minutes",
    streak: 3,
    bestStreak: 15,
    isActive: true,
    createdAt: "2024-01-05T00:00:00Z",
    completionRate: 78
  },
  {
    id: "4",
    title: "Read books",
    description: "Expand knowledge and enjoy fiction",
    type: "weekly",
    category: "Learning",
    target: "3 books per month",
    streak: 2,
    bestStreak: 6,
    isActive: true,
    createdAt: "2024-01-01T00:00:00Z",
    completionRate: 88
  }
];

const getGoals = async (req, res) => {
  try {
    const activeGoals = mockGoals.filter(goal => goal.isActive);
    
    res.json({
      goals: activeGoals,
      message: "🎯 Goals loaded successfully! Ready to crush your targets!",
      totalGoals: activeGoals.length,
      averageCompletionRate: Math.round(
        activeGoals.reduce((sum, goal) => sum + goal.completionRate, 0) / activeGoals.length
      )
    });
  } catch (error) {
    console.error('Get goals error:', error);
    res.status(500).json({ error: 'Failed to fetch goals' });
  }
};

const createGoal = async (req, res) => {
  try {
    const { title, description, type, category, target } = req.body;

    // Validation
    if (!title || !description || !type || !category || !target) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const validTypes = ['daily', 'weekly', 'monthly'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: 'Invalid goal type' });
    }

    const validCategories = ['Creative', 'Learning', 'Health', 'Work', 'Personal', 'Social'];
    if (!validCategories.includes(category)) {
      return res.status(400).json({ error: 'Invalid category' });
    }

    // Create new goal
    const newGoal = {
      id: Date.now().toString(),
      title: title.trim(),
      description: description.trim(),
      type,
      category,
      target: target.trim(),
      streak: 0,
      bestStreak: 0,
      isActive: true,
      createdAt: new Date().toISOString(),
      completionRate: 0
    };

    mockGoals.push(newGoal);

    // Generate encouraging message
    const encouragementMessages = [
      "🌱 Amazing! You've planted the seed for a new habit! Let's watch it grow!",
      "🎯 Perfect! You're setting yourself up for success! I believe in you!",
      "⭐ Wonderful! Every great journey starts with a single step like this!",
      "🚀 Fantastic! You're building the life you want, one goal at a time!",
      "💪 Yes! You're taking control and making positive changes! So proud of you!"
    ];

    const encouragementMessage = encouragementMessages[Math.floor(Math.random() * encouragementMessages.length)];

    res.status(201).json({
      goal: newGoal,
      encouragementMessage,
      message: "🎉 Goal created successfully! Time to make it happen!",
      totalGoals: mockGoals.filter(g => g.isActive).length
    });

  } catch (error) {
    console.error('Create goal error:', error);
    res.status(500).json({ error: 'Failed to create goal' });
  }
};

const updateGoal = async (req, res) => {
  try {
    const { goalId } = req.params;
    const updates = req.body;

    const goalIndex = mockGoals.findIndex(g => g.id === goalId);
    if (goalIndex === -1) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    // Apply updates
    Object.keys(updates).forEach(key => {
      if (key !== 'id' && key !== 'createdAt') {
        if (typeof updates[key] === 'string') {
          mockGoals[goalIndex][key] = updates[key].trim();
        } else {
          mockGoals[goalIndex][key] = updates[key];
        }
      }
    });

    const encouragementMessages = [
      "✨ Great! You're fine-tuning your path to success!",
      "🔧 Perfect! Adjustments like these show you're committed to growth!",
      "🎯 Excellent! You're optimizing your goals for better results!",
      "🌟 Wonderful! Evolving your goals shows real wisdom!"
    ];

    const encouragementMessage = encouragementMessages[Math.floor(Math.random() * encouragementMessages.length)];

    res.json({
      goal: mockGoals[goalIndex],
      encouragementMessage,
      message: "🔄 Goal updated successfully! Keep refining your journey!"
    });

  } catch (error) {
    console.error('Update goal error:', error);
    res.status(500).json({ error: 'Failed to update goal' });
  }
};

const deleteGoal = async (req, res) => {
  try {
    const { goalId } = req.params;

    const goalIndex = mockGoals.findIndex(g => g.id === goalId);
    if (goalIndex === -1) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    // Soft delete by marking as inactive
    mockGoals[goalIndex].isActive = false;

    const encouragementMessages = [
      "🌈 It's okay to let go of goals that no longer serve you. You're making space for new growth!",
      "💙 Sometimes removing goals is just as important as adding them. You're being mindful!",
      "🌿 You're pruning your goals like a wise gardener. This helps the others flourish!",
      "✨ Making space for what matters most. That's real wisdom!"
    ];

    const encouragementMessage = encouragementMessages[Math.floor(Math.random() * encouragementMessages.length)];

    res.json({
      message: 'Goal archived successfully',
      encouragementMessage,
      archivedGoal: mockGoals[goalIndex].title
    });

  } catch (error) {
    console.error('Delete goal error:', error);
    res.status(500).json({ error: 'Failed to delete goal' });
  }
};

const toggleGoalStatus = async (req, res) => {
  try {
    const { goalId } = req.params;

    const goalIndex = mockGoals.findIndex(g => g.id === goalId);
    if (goalIndex === -1) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    mockGoals[goalIndex].isActive = !mockGoals[goalIndex].isActive;

    let encouragementMessage;
    if (mockGoals[goalIndex].isActive) {
      const messages = [
        "🎉 Welcome back! Ready to crush this goal again!",
        "⚡ Reactivated! Let's build on your previous progress!",
        "🌟 Great to have this goal back in action!",
        "🚀 Restarted and ready to go! You've got this!"
      ];
      encouragementMessage = messages[Math.floor(Math.random() * messages.length)];
    } else {
      const messages = [
        "😌 Taking a break from this goal. That's perfectly fine!",
        "🌙 Paused for now. You can always come back to it!",
        "💤 Resting this goal. Sometimes we need to focus elsewhere!",
        "🤗 It's okay to pause. You're being mindful of your capacity!"
      ];
      encouragementMessage = messages[Math.floor(Math.random() * messages.length)];
    }

    res.json({
      goal: mockGoals[goalIndex],
      encouragementMessage,
      message: `🔄 Goal ${mockGoals[goalIndex].isActive ? 'activated' : 'paused'} successfully!`
    });

  } catch (error) {
    console.error('Toggle goal status error:', error);
    res.status(500).json({ error: 'Failed to toggle goal status' });
  }
};

module.exports = {
  getGoals,
  createGoal,
  updateGoal,
  deleteGoal,
  toggleGoalStatus
};