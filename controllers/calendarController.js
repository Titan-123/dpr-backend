// Demo version with mock calendar data
const mockCalendarData = {
  "2024-12-16": {
    date: "2024-12-16",
    completed: 3,
    total: 3,
    completionRate: 100,
    targets: [
      { id: "1", title: "Write 500 words", completed: true, category: "Creative" },
      { id: "2", title: "Study for 2 hours", completed: true, category: "Learning" },
      { id: "3", title: "Exercise 30 minutes", completed: true, category: "Health" }
    ],
    reflection: "Amazing day! Felt so productive and energized. The morning routine really helped set the tone.",
    mood: "excellent",
    highlights: ["Finished a short story", "Had a breakthrough in JavaScript concepts", "Great workout session"],
    motivationalMessage: "🌟 You're absolutely crushing it today! This energy is contagious!"
  },
  "2024-12-15": {
    date: "2024-12-15", 
    completed: 2,
    total: 3,
    completionRate: 67,
    targets: [
      { id: "1", title: "Write 500 words", completed: true, category: "Creative" },
      { id: "2", title: "Study for 2 hours", completed: false, category: "Learning" },
      { id: "3", title: "Exercise 30 minutes", completed: true, category: "Health" }
    ],
    reflection: "Good day overall. Missed study time because of an unexpected meeting, but still proud of what I accomplished.",
    mood: "good",
    highlights: ["Productive writing session"],
    motivationalMessage: "👍 Solid work today! You're making meaningful progress!"
  },
  "2024-12-14": {
    date: "2024-12-14",
    completed: 1,
    total: 3, 
    completionRate: 33,
    targets: [
      { id: "1", title: "Write 500 words", completed: false, category: "Creative" },
      { id: "2", title: "Study for 2 hours", completed: false, category: "Learning" },
      { id: "3", title: "Exercise 30 minutes", completed: true, category: "Health" }
    ],
    reflection: "Tough day. Felt overwhelmed but at least managed to get some exercise. Tomorrow is a fresh start.",
    mood: "difficult",
    highlights: ["Went for a walk in nature"],
    motivationalMessage: "🤗 Tough days are part of the journey. You're not alone in this!"
  },
  "2024-12-13": {
    date: "2024-12-13",
    completed: 3,
    total: 3,
    completionRate: 100,
    targets: [
      { id: "1", title: "Write 500 words", completed: true, category: "Creative" },
      { id: "2", title: "Study for 2 hours", completed: true, category: "Learning" },
      { id: "3", title: "Exercise 30 minutes", completed: true, category: "Health" }
    ],
    mood: "excellent",
    highlights: ["Perfect completion day", "Felt very motivated"],
    motivationalMessage: "💎 Incredible! You turned a challenging day into success!"
  }
};

const getCalendarData = async (req, res) => {
  try {
    const month = parseInt(req.query.month);
    const year = parseInt(req.query.year);

    // For demo, return all mock data regardless of month/year
    res.json({
      calendarData: mockCalendarData,
      message: "📅 Calendar loaded! Your journey story is beautiful!",
      totalDays: Object.keys(mockCalendarData).length,
      averageCompletion: Math.round(
        Object.values(mockCalendarData).reduce((sum, day) => sum + day.completionRate, 0) / 
        Object.keys(mockCalendarData).length
      ),
      requestedPeriod: month && year ? `${year}-${month.toString().padStart(2, '0')}` : 'current'
    });
  } catch (error) {
    console.error('Calendar data error:', error);
    res.status(500).json({ error: 'Failed to fetch calendar data' });
  }
};

const getDayData = async (req, res) => {
  try {
    const { date } = req.params;
    
    const dayData = mockCalendarData[date];
    if (!dayData) {
      // Create a basic day entry for dates not in mock data
      const basicDayData = {
        date: date,
        completed: 0,
        total: 3,
        completionRate: 0,
        targets: [
          { id: "1", title: "Write 500 words", completed: false, category: "Creative" },
          { id: "2", title: "Study for 2 hours", completed: false, category: "Learning" },
          { id: "3", title: "Exercise 30 minutes", completed: false, category: "Health" }
        ],
        reflection: "",
        mood: "okay",
        highlights: [],
        motivationalMessage: "🌱 Every day is a new opportunity to grow. You've got this!"
      };
      
      return res.json({
        dayData: basicDayData,
        message: "📝 New day entry created! Ready to make it amazing!",
        isNewDay: true
      });
    }

    res.json({
      dayData: dayData,
      message: "📖 Day data loaded! Your progress story continues!",
      isNewDay: false
    });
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

    // Update mock data
    if (!mockCalendarData[date]) {
      mockCalendarData[date] = {
        date,
        completed: 0,
        total: 3,
        targets: [],
        highlights: []
      };
    }

    mockCalendarData[date].reflection = reflection.trim();

    const encouragementMessages = [
      "📝 Beautiful reflection! Self-awareness is the first step to growth!",
      "✨ Thank you for taking time to reflect. This practice will serve you well!",
      "🌟 Your thoughtfulness shines through. Reflection builds wisdom!",
      "💭 Wonderful insights! You're developing such healthy habits!",
      "🌱 This reflection shows how much you're growing. Keep it up!"
    ];

    const encouragementMessage = encouragementMessages[Math.floor(Math.random() * encouragementMessages.length)];

    res.json({
      dayData: mockCalendarData[date],
      encouragementMessage,
      message: "💭 Reflection saved! Your insights are valuable!"
    });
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

    // Update mock data
    if (!mockCalendarData[date]) {
      mockCalendarData[date] = {
        date,
        completed: 0,
        total: 3,
        targets: [],
        highlights: []
      };
    }

    mockCalendarData[date].mood = mood;

    // Generate mood-specific messages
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

    res.json({
      dayData: mockCalendarData[date],
      encouragementMessage,
      message: "💝 Mood updated! Thank you for sharing how you feel!"
    });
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

    // Update mock data
    if (!mockCalendarData[date]) {
      mockCalendarData[date] = {
        date,
        completed: 0,
        total: 3,
        targets: [],
        highlights: []
      };
    }

    if (!mockCalendarData[date].highlights) {
      mockCalendarData[date].highlights = [];
    }

    mockCalendarData[date].highlights.push(highlight.trim());

    const encouragementMessages = [
      "✨ Love this highlight! Celebrating the good moments is so important!",
      "🌟 What a beautiful moment to capture! You're practicing gratitude!",
      "💫 Wonderful highlight! These positive moments add up to a beautiful life!",
      "🎉 Yes! Acknowledging the good things helps them grow!",
      "🌈 Such a lovely highlight! You're building a treasure trove of memories!"
    ];

    const encouragementMessage = encouragementMessages[Math.floor(Math.random() * encouragementMessages.length)];

    res.json({
      dayData: mockCalendarData[date],
      encouragementMessage,
      message: "🌟 Highlight added! These moments matter so much!"
    });
  } catch (error) {
    console.error('Add highlight error:', error);
    res.status(500).json({ error: 'Failed to add highlight' });
  }
};

const getMoodInsights = async (req, res) => {
  try {
    // Calculate mood distribution from mock data
    const moodCounts = {
      excellent: 0,
      good: 0,
      okay: 0,
      difficult: 0,
      challenging: 0
    };

    const daysWithMood = Object.values(mockCalendarData).filter(day => day.mood);
    
    daysWithMood.forEach(day => {
      if (day.mood && moodCounts[day.mood] !== undefined) {
        moodCounts[day.mood]++;
      }
    });

    const totalDays = daysWithMood.length;
    const moodDistribution = {};
    
    Object.keys(moodCounts).forEach(mood => {
      moodDistribution[mood] = totalDays > 0 ? Math.round((moodCounts[mood] / totalDays) * 100) : 0;
    });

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
      recentMoods: Object.values(mockCalendarData)
        .filter(day => day.mood)
        .slice(0, 7)
        .map(day => ({
          date: day.date,
          mood: day.mood
        })),
      message: "😊 Mood insights loaded! Understanding your patterns helps you grow!"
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