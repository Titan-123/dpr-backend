const Goal = require('../models/Goal');
const DayEntry = require('../models/DayEntry');
const moment = require('moment');

// Demo version with rich mock analytics data
const getAnalytics = async (req, res) => {
  try {
    const mockAnalyticsData = {
      weeklyCompletion: 82,
      monthlyCompletion: 78,
      currentStreak: 12,
      bestStreak: 21,
      totalTargetsCompleted: 156,
      consistencyScore: 85,
      improvementAreas: ["Weekend consistency", "Evening targets", "Health goals"],
      strengths: ["Morning routine", "Learning habits", "Writing practice"],
      motivationalInsight: "🔥 You're on an amazing streak! Your consistency is truly inspiring!",
      categoryBreakdown: [
        { category: "Creative", completionRate: 88, total: 25, completed: 22 },
        { category: "Learning", completionRate: 92, total: 30, completed: 28 },
        { category: "Health", completionRate: 75, total: 20, completed: 15 },
        { category: "Personal", completionRate: 85, total: 15, completed: 13 }
      ],
      weeklyData: [
        { day: "Mon", completion: 100, completed: 3, total: 3 },
        { day: "Tue", completion: 67, completed: 2, total: 3 },
        { day: "Wed", completion: 100, completed: 3, total: 3 },
        { day: "Thu", completion: 100, completed: 3, total: 3 },
        { day: "Fri", completion: 33, completed: 1, total: 3 },
        { day: "Sat", completion: 67, completed: 2, total: 3 },
        { day: "Sun", completion: 100, completed: 3, total: 3 }
      ],
      monthlyTrends: [
        { week: "Week 1", completion: 85 },
        { week: "Week 2", completion: 72 },
        { week: "Week 3", completion: 91 },
        { week: "Week 4", completion: 78 }
      ],
      insights: {
        bestDay: "Wednesday",
        mostProductiveTime: "Morning",
        strongestCategory: "Learning",
        growthArea: "Weekend consistency"
      },
      message: "📊 Analytics loaded! Your progress story is inspiring!",
      timestamp: new Date().toISOString()
    };

    res.json(mockAnalyticsData);
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch analytics data' });
  }
};

const getWeeklyData = async (req, res) => {
  try {
    const offset = parseInt(req.query.offset) || 0;
    
    // Generate different data based on offset
    const baseData = [
      { day: "Mon", completion: 100, completed: 3, total: 3 },
      { day: "Tue", completion: 67, completed: 2, total: 3 },
      { day: "Wed", completion: 100, completed: 3, total: 3 },
      { day: "Thu", completion: 100, completed: 3, total: 3 },
      { day: "Fri", completion: 33, completed: 1, total: 3 },
      { day: "Sat", completion: 67, completed: 2, total: 3 },
      { day: "Sun", completion: 100, completed: 3, total: 3 }
    ];

    // Slightly modify data for different weeks
    const weeklyData = baseData.map(day => ({
      ...day,
      completion: Math.max(0, Math.min(100, day.completion + (Math.random() - 0.5) * 30)),
      completed: Math.floor(Math.random() * 4),
      total: 3
    }));

    res.json({
      weeklyData,
      weekOffset: offset,
      message: `📅 Week ${offset === 0 ? '(Current)' : `${offset} ago`} data loaded!`,
      averageCompletion: Math.round(weeklyData.reduce((sum, day) => sum + day.completion, 0) / 7)
    });
  } catch (error) {
    console.error('Weekly data error:', error);
    res.status(500).json({ error: 'Failed to fetch weekly data' });
  }
};

const getMonthlyTrends = async (req, res) => {
  try {
    const monthlyTrends = [
      { week: "Week 1", completion: 85, trend: "↗️" },
      { week: "Week 2", completion: 72, trend: "↘️" },
      { week: "Week 3", completion: 91, trend: "↗️" },
      { week: "Week 4", completion: 78, trend: "↘️" }
    ];

    const averageCompletion = Math.round(
      monthlyTrends.reduce((sum, week) => sum + week.completion, 0) / monthlyTrends.length
    );

    let trendInsight = "";
    if (averageCompletion >= 85) {
      trendInsight = "🌟 Excellent monthly performance! You're building incredible consistency!";
    } else if (averageCompletion >= 75) {
      trendInsight = "💪 Strong monthly progress! You're developing great habits!";
    } else if (averageCompletion >= 65) {
      trendInsight = "🌱 Good foundation! Keep building on this steady progress!";
    } else {
      trendInsight = "🤗 Every journey has ups and downs. You're learning and growing!";
    }

    res.json({
      monthlyTrends,
      averageCompletion,
      trendInsight,
      message: "📈 Monthly trends loaded! See how you're growing!",
      totalWeeks: monthlyTrends.length
    });
  } catch (error) {
    console.error('Monthly trends error:', error);
    res.status(500).json({ error: 'Failed to fetch monthly trends' });
  }
};

module.exports = {
  getAnalytics,
  getWeeklyData,
  getMonthlyTrends
};