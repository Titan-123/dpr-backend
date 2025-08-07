const Goal = require('../models/Goal');
const Achievement = require('../models/Achievement');

const getGoals = async (req, res) => {
  try {
    const goals = await Goal.find({ isActive: true })
      .sort({ createdAt: -1 });

    const formattedGoals = goals.map(goal => ({
      id: goal._id.toString(),
      title: goal.title,
      description: goal.description,
      type: goal.type,
      category: goal.category,
      target: goal.target,
      streak: goal.streak,
      bestStreak: goal.bestStreak,
      isActive: goal.isActive,
      createdAt: goal.createdAt.toISOString(),
      completionRate: goal.completionRate
    }));

    res.json(formattedGoals);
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

    // Create the goal
    const newGoal = new Goal({
      title: title.trim(),
      description: description.trim(),
      type,
      category,
      target: target.trim(),
      streak: 0,
      bestStreak: 0,
      isActive: true
    });

    const savedGoal = await newGoal.save();

    // Check for achievement (first goal, milestone goals, etc.)
    const totalGoals = await Goal.countDocuments({ isActive: true });
    const stats = {
      totalGoals,
      currentStreak: 0,
      todayCompletion: 0,
      weeklyCompletion: 0
    };

    const newAchievements = await Achievement.checkAndAwardAchievements(null, stats);

    // Generate encouraging message for goal creation
    const encouragementMessages = [
      "🌱 Amazing! You've planted the seed for a new habit! Let's watch it grow!",
      "🎯 Perfect! You're setting yourself up for success! I believe in you!",
      "⭐ Wonderful! Every great journey starts with a single step like this!",
      "🚀 Fantastic! You're building the life you want, one goal at a time!",
      "💪 Yes! You're taking control and making positive changes! So proud of you!"
    ];

    const encouragementMessage = encouragementMessages[Math.floor(Math.random() * encouragementMessages.length)];

    const responseGoal = {
      id: savedGoal._id.toString(),
      title: savedGoal.title,
      description: savedGoal.description,
      type: savedGoal.type,
      category: savedGoal.category,
      target: savedGoal.target,
      streak: savedGoal.streak,
      bestStreak: savedGoal.bestStreak,
      isActive: savedGoal.isActive,
      createdAt: savedGoal.createdAt.toISOString()
    };

    res.status(201).json({
      goal: responseGoal,
      encouragementMessage,
      newAchievements: newAchievements.map(a => ({
        id: a._id.toString(),
        title: a.title,
        description: a.description,
        icon: a.icon
      }))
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

    // Find the goal
    const goal = await Goal.findById(goalId);
    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    // Validate updates
    if (updates.type) {
      const validTypes = ['daily', 'weekly', 'monthly'];
      if (!validTypes.includes(updates.type)) {
        return res.status(400).json({ error: 'Invalid goal type' });
      }
    }

    if (updates.category) {
      const validCategories = ['Creative', 'Learning', 'Health', 'Work', 'Personal', 'Social'];
      if (!validCategories.includes(updates.category)) {
        return res.status(400).json({ error: 'Invalid category' });
      }
    }

    // Apply updates
    Object.keys(updates).forEach(key => {
      if (key !== 'id' && key !== '_id' && key !== 'createdAt' && key !== 'updatedAt') {
        if (typeof updates[key] === 'string') {
          goal[key] = updates[key].trim();
        } else {
          goal[key] = updates[key];
        }
      }
    });

    const updatedGoal = await goal.save();

    const encouragementMessages = [
      "✨ Great! You're fine-tuning your path to success!",
      "🔧 Perfect! Adjustments like these show you're committed to growth!",
      "🎯 Excellent! You're optimizing your goals for better results!",
      "🌟 Wonderful! Evolving your goals shows real wisdom!"
    ];

    const encouragementMessage = encouragementMessages[Math.floor(Math.random() * encouragementMessages.length)];

    const responseGoal = {
      id: updatedGoal._id.toString(),
      title: updatedGoal.title,
      description: updatedGoal.description,
      type: updatedGoal.type,
      category: updatedGoal.category,
      target: updatedGoal.target,
      streak: updatedGoal.streak,
      bestStreak: updatedGoal.bestStreak,
      isActive: updatedGoal.isActive,
      createdAt: updatedGoal.createdAt.toISOString()
    };

    res.json({
      goal: responseGoal,
      encouragementMessage
    });

  } catch (error) {
    console.error('Update goal error:', error);
    res.status(500).json({ error: 'Failed to update goal' });
  }
};

const deleteGoal = async (req, res) => {
  try {
    const { goalId } = req.params;

    const goal = await Goal.findById(goalId);
    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    // Soft delete by marking as inactive
    goal.isActive = false;
    await goal.save();

    const encouragementMessages = [
      "🌈 It's okay to let go of goals that no longer serve you. You're making space for new growth!",
      "💙 Sometimes removing goals is just as important as adding them. You're being mindful!",
      "🌿 You're pruning your goals like a wise gardener. This helps the others flourish!",
      "✨ Making space for what matters most. That's real wisdom!"
    ];

    const encouragementMessage = encouragementMessages[Math.floor(Math.random() * encouragementMessages.length)];

    res.json({
      message: 'Goal archived successfully',
      encouragementMessage
    });

  } catch (error) {
    console.error('Delete goal error:', error);
    res.status(500).json({ error: 'Failed to delete goal' });
  }
};

const toggleGoalStatus = async (req, res) => {
  try {
    const { goalId } = req.params;

    const goal = await Goal.findById(goalId);
    if (!goal) {
      return res.status(404).json({ error: 'Goal not found' });
    }

    goal.isActive = !goal.isActive;
    const updatedGoal = await goal.save();

    let encouragementMessage;
    if (goal.isActive) {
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

    const responseGoal = {
      id: updatedGoal._id.toString(),
      title: updatedGoal.title,
      description: updatedGoal.description,
      type: updatedGoal.type,
      category: updatedGoal.category,
      target: updatedGoal.target,
      streak: updatedGoal.streak,
      bestStreak: updatedGoal.bestStreak,
      isActive: updatedGoal.isActive,
      createdAt: updatedGoal.createdAt.toISOString()
    };

    res.json({
      goal: responseGoal,
      encouragementMessage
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