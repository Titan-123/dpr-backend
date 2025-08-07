const express = require('express');
const router = express.Router();
const { getDashboard, toggleTarget } = require('../controllers/dashboardController');

// GET /api/dashboard - Get dashboard data
router.get('/', getDashboard);

// POST /api/dashboard/targets/:targetId/toggle - Toggle target completion
router.post('/targets/:targetId/toggle', toggleTarget);

module.exports = router;