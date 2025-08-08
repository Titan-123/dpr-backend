const express = require('express');
const router = express.Router();
const { 
  getGoals, 
  createGoal, 
  updateGoal, 
  deleteGoal, 
  toggleGoalStatus 
} = require('../controllers/goalsController');

// GET /api/goals - Get all goals
router.get('/', getGoals);

// POST /api/goals - Create a new goal
router.post('/', createGoal);

// PATCH /api/goals/:goalId - Update a goal
router.patch('/:goalId', updateGoal);

// DELETE /api/goals/:goalId - Delete a goal
router.delete('/:goalId', deleteGoal);

// POST /api/goals/:goalId/toggle - Toggle goal active status
router.post('/:goalId/toggle', toggleGoalStatus);

module.exports = router;