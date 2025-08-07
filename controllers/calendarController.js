const DayEntry = require('../models/DayEntry');
const Goal = require('../models/Goal');
const moment = require('moment');

const getCalendarData = async (req, res) => {
  try {
    const month = parseInt(req.query.month);
    const year = parseInt(req.query.year);

    let startDate, endDate;
    
    if (month && year) {
      startDate = new Date(year, month - 1, 1);
      endDate = new Date(year, month, 0);
    } else {
      // Default to current month
      const now = new Date();
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    }

    const entries = await DayEntry.find({
      date: { $gte: startDate, $lte: endDate }
    }).populate('targets.goalId');

    const calendarData = {};
    
    entries.forEach(entry => {
      const dateKey = moment(entry.date).format('YYYY-MM-DD');
      const stats = entry.completionStats;
      
      calendarData[dateKey] = {
        date: dateKey,
        completed: stats.completed,
        total: stats.total,
        completionRate: stats.completionRate,
        targets: entry.targets.map(target => ({
          id: target.goalId ? target.goalId._id.toString() : target.goalId,
          title: target.title,
          completed: target.completed,
          category: target.category,
          completedAt: target.completedAt
        })),
        reflection: entry.reflection,
        mood: entry.mood,
        highlights: entry.highlights.map(h => h.text),
        motivationalMessage: entry.motivationalMessage
      };
    });

    res.json(calendarData);
  } catch (error) {
    console.error('Calendar data error:', error);
    res.status(500).json({ error: 'Failed to fetch calendar data' });
  }
};

const getDayData = async (req, res) => {
  try {
    const { date } = req.params;
    
    const dayEntry = await DayEntry.getOrCreateDayEntry(date);
    await dayEntry.populate('targets.goalId');

    if (!dayEntry) {
      return res.status(404).json({ error: 'Day data not found' });
    }

    const stats = dayEntry.completionStats;
    
    // Generate motivational message if not exists
    if (!dayEntry.motivationalMessage) {
      dayEntry.motivationalMessage = DayEntry.getMotivationalMessage(
        stats.completionRate, 
        dayEntry.mood
      );
      await dayEntry.save();
    }

    const responseData = {
      date: moment(dayEntry.date).format('YYYY-MM-DD'),
      completed: stats.completed,
      total: stats.total,
      completionRate: stats.completionRate,
      targets: dayEntry.targets.map(target => ({
        id: target.goalId ? target.goalId._id.toString() : target.goalId,
        title: target.title,
        completed: target.completed,
        category: target.category,
        completedAt: target.completedAt,
        notes: target.notes
      })),
      reflection: dayEntry.reflection,
      mood: dayEntry.mood,
      highlights: dayEntry.highlights.map(h => ({
        text: h.text,
        createdAt: h.createdAt
      })),
      motivationalMessage: dayEntry.motivationalMessage
    };

    res.json(responseData);
  } catch (error) {
    console.error('Get day data error:', error);
    res.status(500).json({ error: 'Failed to fetch day data' });
  }
};

const saveReflection = async (req, res) => {
  try {
    const { date } = req.params;
    const { reflection } = req.body;

    if (!reflection || reflection.trim() === '') {
      return res.status(400).json({ error: 'Reflection is required' });
    }

    const dayEntry = await DayEntry.getOrCreateDayEntry(date);
    await dayEntry.saveReflection(reflection.trim());

    // Generate encouraging message for reflection
    const encouragementMessages = [
      "📝 Beautiful reflection! Self-awareness is the first step to growth!",
      "✨ Thank you for taking time to reflect. This practice will serve you well!",
      "🌟 Your thoughtfulness shines through. Reflection builds wisdom!",
      "💭 Wonderful insights! You're developing such healthy habits!",
      "🌱 This reflection shows how much you're growing. Keep it up!"
    ];

    const encouragementMessage = encouragementMessages[Math.floor(Math.random() * encouragementMessages.length)];

    const stats = dayEntry.completionStats;
    const responseData = {
      date: moment(dayEntry.date).format('YYYY-MM-DD'),
      completed: stats.completed,
      total: stats.total,
      reflection: dayEntry.reflection,
      mood: dayEntry.mood,
      highlights: dayEntry.highlights.map(h => h.text),
      encouragementMessage
    };

    res.json(responseData);
  } catch (error) {
    console.error('Save reflection error:', error);
    res.status(500).json({ error: 'Failed to save reflection' });
  }
};

const updateMood = async (req, res) => {
  try {
    const { date } = req.params;
    const { mood } = req.body;

    const validMoods = ['excellent', 'good', 'okay', 'difficult', 'challenging'];
    if (!mood || !validMoods.includes(mood)) {
      return res.status(400).json({ error: 'Valid mood is required' });
    }

    const dayEntry = await DayEntry.getOrCreateDayEntry(date);
    await dayEntry.updateMood(mood);

    // Update motivational message based on new mood
    const stats = dayEntry.completionStats;
    dayEntry.motivationalMessage = DayEntry.getMotivationalMessage(stats.completionRate, mood);
    await dayEntry.save();

    // Generate mood-specific encouragement
    const moodMessages = {
      excellent: [
        "🌟 Wonderful! Your positive energy is contagious!",
        "✨ So glad you're feeling excellent! You deserve this joy!",
        "🎉 Amazing mood! You're radiating positivity!"
      ],
      good: [
        "😊 Great to hear you're feeling good! Keep that positive momentum!",
        "👍 A good day is a gift! Enjoy every moment of it!",
        "🌈 Feeling good is wonderful! You're doing great!"
      ],
      okay: [
        "🤗 Okay days are perfectly normal. You're doing just fine!",
        "💙 Some days are just okay, and that's completely valid!",
        "🌿 Steady as you go. Okay days are part of the journey!"
      ],
      difficult: [
        "🤗 I see you're having a difficult day. You're not alone in this!",
        "💜 Difficult days are temporary. You're stronger than you know!",
        "🌙 It's okay to have tough days. Be gentle with yourself!"
      ],
      challenging: [
        "💪 Challenging days test our strength. You're handling this with grace!",
        "🛡️ You're facing challenges head-on. That takes real courage!",
        "🌅 After every challenging day comes a new dawn. You've got this!"
      ]
    };

    const encouragementMessage = moodMessages[mood][Math.floor(Math.random() * moodMessages[mood].length)];

    const responseData = {
      date: moment(dayEntry.date).format('YYYY-MM-DD'),
      completed: stats.completed,
      total: stats.total,
      reflection: dayEntry.reflection,
      mood: dayEntry.mood,
      highlights: dayEntry.highlights.map(h => h.text),
      motivationalMessage: dayEntry.motivationalMessage,
      encouragementMessage
    };

    res.json(responseData);
  } catch (error) {
    console.error('Update mood error:', error);
    res.status(500).json({ error: 'Failed to update mood' });
  }
};

const addHighlight = async (req, res) => {
  try {
    const { date } = req.params;
    const { highlight } = req.body;

    if (!highlight || highlight.trim() === '') {
      return res.status(400).json({ error: 'Highlight is required' });
    }

    const dayEntry = await DayEntry.getOrCreateDayEntry(date);
    await dayEntry.addHighlight(highlight.trim());

    // Generate encouraging message for adding highlights
    const encouragementMessages = [
      "✨ Love this highlight! Celebrating the good moments is so important!",
      "🌟 What a beautiful moment to capture! You're practicing gratitude!",
      "💫 Wonderful highlight! These positive moments add up to a beautiful life!",
      "🎉 Yes! Acknowledging the good things helps them grow!",
      "🌈 Such a lovely highlight! You're building a treasure trove of memories!"
    ];

    const encouragementMessage = encouragementMessages[Math.floor(Math.random() * encouragementMessages.length)];

    const stats = dayEntry.completionStats;
    const responseData = {
      date: moment(dayEntry.date).format('YYYY-MM-DD'),
      completed: stats.completed,
      total: stats.total,
      reflection: dayEntry.reflection,
      mood: dayEntry.mood,
      highlights: dayEntry.highlights.map(h => ({
        text: h.text,
        createdAt: h.createdAt
      })),
      encouragementMessage
    };

    res.json(responseData);
  } catch (error) {
    console.error('Add highlight error:', error);
    res.status(500).json({ error: 'Failed to add highlight' });
  }
};

// Additional endpoint to get mood insights
const getMoodInsights = async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const entries = await DayEntry.find({
      date: { $gte: thirtyDaysAgo },
      mood: { $exists: true }
    }).sort({ date: -1 });

    const moodCounts = {
      excellent: 0,
      good: 0,
      okay: 0,
      difficult: 0,
      challenging: 0
    };

    entries.forEach(entry => {
      if (entry.mood) {
        moodCounts[entry.mood]++;
      }
    });

    const totalDays = entries.length;
    const moodDistribution = {};
    
    Object.keys(moodCounts).forEach(mood => {
      moodDistribution[mood] = totalDays > 0 ? Math.round((moodCounts[mood] / totalDays) * 100) : 0;
    });

    // Generate mood insight
    const positivePercentage = moodDistribution.excellent + moodDistribution.good;
    let moodInsight = "";
    
    if (positivePercentage >= 70) {
      moodInsight = "🌟 You're having predominantly positive days! Your emotional well-being looks great!";
    } else if (positivePercentage >= 50) {
      moodInsight = "😊 You're maintaining a good balance! Keep nurturing your emotional health!";
    } else {
      moodInsight = "🤗 Remember to be gentle with yourself. Every day is a new opportunity for growth!";
    }

    res.json({
      moodDistribution,
      totalDaysTracked: totalDays,
      moodInsight,
      recentMoods: entries.slice(0, 7).map(entry => ({
        date: moment(entry.date).format('YYYY-MM-DD'),
        mood: entry.mood
      }))
    });

  } catch (error) {
    console.error('Mood insights error:', error);
    res.status(500).json({ error: 'Failed to fetch mood insights' });
  }
};

module.exports = {
  getCalendarData,
  getDayData,
  saveReflection,
  updateMood,
  addHighlight,
  getMoodInsights
};