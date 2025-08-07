const Goal = require('../models/Goal');
const DayEntry = require('../models/DayEntry');
const moment = require('moment');

const getAnalytics = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Calculate date ranges
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const monthAgo = new Date(today);
    monthAgo.setMonth(monthAgo.getMonth() - 1);

    // Get all day entries for calculations
    const weekEntries = await DayEntry.find({
      date: { $gte: weekAgo, $lte: today }
    }).sort({ date: 1 });

    const monthEntries = await DayEntry.find({
      date: { $gte: monthAgo, $lte: today }
    }).sort({ date: 1 });

    // Calculate weekly completion
    let weeklyTotal = 0;
    let weeklyCompleted = 0;
    weekEntries.forEach(entry => {
      weeklyTotal += entry.targets.length;
      weeklyCompleted += entry.targets.filter(t => t.completed).length;
    });
    const weeklyCompletion = weeklyTotal > 0 ? Math.round((weeklyCompleted / weeklyTotal) * 100) : 0;

    // Calculate monthly completion
    let monthlyTotal = 0;
    let monthlyCompleted = 0;
    monthEntries.forEach(entry => {
      monthlyTotal += entry.targets.length;
      monthlyCompleted += entry.targets.filter(t => t.completed).length;
    });
    const monthlyCompletion = monthlyTotal > 0 ? Math.round((monthlyCompleted / monthlyTotal) * 100) : 0;

    // Calculate current streak
    let currentStreak = 0;
    const checkDate = new Date(today);
    
    while (true) {
      const dayEntry = await DayEntry.findOne({ date: checkDate });
      if (!dayEntry || dayEntry.targets.length === 0) break;
      
      const dayCompletion = dayEntry.completionStats.completionRate;
      if (dayCompletion >= 80) { // 80%+ considered successful
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    // Calculate best streak
    let bestStreak = 0;
    let tempStreak = 0;
    const allEntries = await DayEntry.find({}).sort({ date: 1 });
    
    allEntries.forEach(entry => {
      const completion = entry.completionStats.completionRate;
      if (completion >= 80) {
        tempStreak++;
        if (tempStreak > bestStreak) {
          bestStreak = tempStreak;
        }
      } else {
        tempStreak = 0;
      }
    });

    // Total targets completed
    const totalTargetsCompleted = await DayEntry.aggregate([
      { $unwind: '$targets' },
      { $match: { 'targets.completed': true } },
      { $count: 'total' }
    ]);

    // Calculate consistency score (based on regular completion over time)
    const consistencyDays = Math.min(monthEntries.length, 30);
    const successfulDays = monthEntries.filter(entry => 
      entry.completionStats.completionRate >= 80
    ).length;
    const consistencyScore = consistencyDays > 0 ? Math.round((successfulDays / consistencyDays) * 100) : 0;

    // Analyze improvement areas and strengths
    const categoryStats = {};
    const dayOfWeekStats = {};
    const timeStats = { morning: 0, afternoon: 0, evening: 0 };

    monthEntries.forEach(entry => {
      const dayOfWeek = moment(entry.date).format('dddd');
      if (!dayOfWeekStats[dayOfWeek]) {
        dayOfWeekStats[dayOfWeek] = { total: 0, completed: 0 };
      }

      entry.targets.forEach(target => {
        // Category analysis
        if (!categoryStats[target.category]) {
          categoryStats[target.category] = { total: 0, completed: 0 };
        }
        categoryStats[target.category].total++;
        if (target.completed) {
          categoryStats[target.category].completed++;
        }

        // Day of week analysis
        dayOfWeekStats[dayOfWeek].total++;
        if (target.completed) {
          dayOfWeekStats[dayOfWeek].completed++;
        }

        // Time analysis (if we have completion time)
        if (target.completedAt) {
          const hour = new Date(target.completedAt).getHours();
          if (hour < 12) timeStats.morning++;
          else if (hour < 18) timeStats.afternoon++;
          else timeStats.evening++;
        }
      });
    });

    // Identify improvement areas (lowest completion rates)
    const improvementAreas = [];
    Object.keys(categoryStats).forEach(category => {
      const rate = categoryStats[category].total > 0 ? 
        (categoryStats[category].completed / categoryStats[category].total) * 100 : 0;
      if (rate < 70) {
        improvementAreas.push(`${category} goals`);
      }
    });

    Object.keys(dayOfWeekStats).forEach(day => {
      const rate = dayOfWeekStats[day].total > 0 ? 
        (dayOfWeekStats[day].completed / dayOfWeekStats[day].total) * 100 : 0;
      if (rate < 60) {
        improvementAreas.push(`${day} consistency`);
      }
    });

    // Identify strengths (highest completion rates)
    const strengths = [];
    Object.keys(categoryStats).forEach(category => {
      const rate = categoryStats[category].total > 0 ? 
        (categoryStats[category].completed / categoryStats[category].total) * 100 : 0;
      if (rate >= 80) {
        strengths.push(`${category} habits`);
      }
    });

    Object.keys(dayOfWeekStats).forEach(day => {
      const rate = dayOfWeekStats[day].total > 0 ? 
        (dayOfWeekStats[day].completed / dayOfWeekStats[day].total) * 100 : 0;
      if (rate >= 85) {
        strengths.push(`${day} routine`);
      }
    });

    // Generate motivational insights
    let motivationalInsight = "";
    if (currentStreak >= 7) {
      motivationalInsight = "🔥 You're on an amazing streak! Your consistency is truly inspiring!";
    } else if (weeklyCompletion >= 80) {
      motivationalInsight = "⭐ Excellent weekly performance! You're building strong habits!";
    } else if (currentStreak >= 3) {
      motivationalInsight = "💪 Great momentum! Keep building on this solid foundation!";
    } else {
      motivationalInsight = "🌱 Every day is a new opportunity to grow. You've got this!";
    }

    res.json({
      weeklyCompletion,
      monthlyCompletion,
      currentStreak,
      bestStreak,
      totalTargetsCompleted: totalTargetsCompleted[0]?.total || 0,
      consistencyScore,
      improvementAreas: improvementAreas.slice(0, 3), // Top 3 areas
      strengths: strengths.slice(0, 3), // Top 3 strengths
      motivationalInsight,
      categoryBreakdown: Object.keys(categoryStats).map(category => ({
        category,
        completionRate: categoryStats[category].total > 0 ? 
          Math.round((categoryStats[category].completed / categoryStats[category].total) * 100) : 0,
        total: categoryStats[category].total,
        completed: categoryStats[category].completed
      })),
      weeklyData: generateWeeklyData(weekEntries),
      monthlyTrends: generateMonthlyTrends(monthEntries)
    });

  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch analytics data' });
  }
};

const getWeeklyData = async (req, res) => {
  try {
    const offset = parseInt(req.query.offset) || 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - (7 * offset) - 6);
    
    const endDate = new Date(today);
    endDate.setDate(endDate.getDate() - (7 * offset));

    const weekEntries = await DayEntry.find({
      date: { $gte: startDate, $lte: endDate }
    }).sort({ date: 1 });

    const weeklyData = generateWeeklyData(weekEntries, startDate);
    
    res.json(weeklyData);
  } catch (error) {
    console.error('Weekly data error:', error);
    res.status(500).json({ error: 'Failed to fetch weekly data' });
  }
};

const getMonthlyTrends = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const monthAgo = new Date(today);
    monthAgo.setMonth(monthAgo.getMonth() - 1);

    const monthEntries = await DayEntry.find({
      date: { $gte: monthAgo, $lte: today }
    }).sort({ date: 1 });

    const monthlyTrends = generateMonthlyTrends(monthEntries);
    
    res.json(monthlyTrends);
  } catch (error) {
    console.error('Monthly trends error:', error);
    res.status(500).json({ error: 'Failed to fetch monthly trends' });
  }
};

// Helper function to generate weekly data
function generateWeeklyData(entries, startDate = null) {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const weekData = [];

  for (let i = 0; i < 7; i++) {
    const currentDate = startDate ? new Date(startDate) : new Date();
    if (!startDate) {
      currentDate.setDate(currentDate.getDate() - 6 + i);
    } else {
      currentDate.setDate(currentDate.getDate() + i);
    }

    const dayEntry = entries.find(entry => 
      moment(entry.date).format('YYYY-MM-DD') === moment(currentDate).format('YYYY-MM-DD')
    );

    if (dayEntry) {
      const stats = dayEntry.completionStats;
      weekData.push({
        day: days[i],
        completion: stats.completionRate,
        completed: stats.completed,
        total: stats.total
      });
    } else {
      weekData.push({
        day: days[i],
        completion: 0,
        completed: 0,
        total: 0
      });
    }
  }

  return weekData;
}

// Helper function to generate monthly trends
function generateMonthlyTrends(entries) {
  const trends = [];
  const weeks = 4;

  for (let week = 0; week < weeks; week++) {
    const weekEntries = entries.filter(entry => {
      const entryWeek = Math.floor(moment(entry.date).diff(moment().subtract(1, 'month'), 'days') / 7);
      return entryWeek === week;
    });

    let totalTargets = 0;
    let completedTargets = 0;

    weekEntries.forEach(entry => {
      totalTargets += entry.targets.length;
      completedTargets += entry.targets.filter(t => t.completed).length;
    });

    const completion = totalTargets > 0 ? Math.round((completedTargets / totalTargets) * 100) : 0;

    trends.push({
      week: `Week ${week + 1}`,
      completion
    });
  }

  return trends;
}

module.exports = {
  getAnalytics,
  getWeeklyData,
  getMonthlyTrends
};