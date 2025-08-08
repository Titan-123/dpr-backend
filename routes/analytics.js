const express = require('express');
const router = express.Router();
const { 
  getAnalytics, 
  getWeeklyData, 
  getMonthlyTrends 
} = require('../controllers/analyticsController');

// GET /api/analytics - Get comprehensive analytics
router.get('/', getAnalytics);

// GET /api/analytics/weekly - Get weekly data with optional offset
router.get('/weekly', getWeeklyData);

// GET /api/analytics/monthly - Get monthly trends
router.get('/monthly', getMonthlyTrends);

module.exports = router;