const express = require('express');
const router = express.Router();
const { 
  getCalendarData, 
  getDayData, 
  saveReflection, 
  updateMood, 
  addHighlight,
  getMoodInsights 
} = require('../controllers/calendarController');

// GET /api/calendar - Get calendar data for a month
router.get('/', getCalendarData);

// GET /api/calendar/day/:date - Get specific day data
router.get('/day/:date', getDayData);

// POST /api/calendar/day/:date/reflection - Save daily reflection
router.post('/day/:date/reflection', saveReflection);

// POST /api/calendar/day/:date/mood - Update mood for a day
router.post('/day/:date/mood', updateMood);

// POST /api/calendar/day/:date/highlights - Add a highlight for a day
router.post('/day/:date/highlights', addHighlight);

// GET /api/calendar/mood-insights - Get mood tracking insights
router.get('/mood-insights', getMoodInsights);

module.exports = router;