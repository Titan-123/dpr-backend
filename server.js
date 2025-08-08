const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import routes
const dashboardRoutes = require('./routes/dashboard');
const goalsRoutes = require('./routes/goals');
const analyticsRoutes = require('./routes/analytics');
const calendarRoutes = require('./routes/calendar');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// For demo purposes, we'll use mock data instead of MongoDB
console.log('🌟 Starting DPR Backend in Demo Mode');
console.log('💡 Using in-memory data for demonstration');

// API routes
app.get('/api/ping', (req, res) => {
  const ping = process.env.PING_MESSAGE || 'Hello from DPR Backend! 🌟';
  res.json({ 
    message: ping,
    status: 'running',
    mode: 'demo',
    features: [
      '🎯 Goal Management',
      '📊 Smart Analytics', 
      '📅 Calendar & Reflection',
      '🏆 Achievement System',
      '💝 Motivational Support'
    ]
  });
});

app.get('/api/demo', (req, res) => {
  res.json({ 
    message: 'Hello from Express server',
    timestamp: new Date().toISOString(),
    motivationalMessage: '🚀 You\'re building something amazing! Keep going!'
  });
});

// Route handlers - these will use mock data for demo
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/goals', goalsRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/calendar', calendarRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

// Handle 404
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    availableEndpoints: [
      'GET /api/ping',
      'GET /api/demo', 
      'GET /api/dashboard',
      'GET /api/goals',
      'GET /api/analytics',
      'GET /api/calendar'
    ]
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log('');
  console.log('🎉 DPR Backend Server Started Successfully!');
  console.log(`🌐 Server running on http://localhost:${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('');
  console.log('📡 Available API Endpoints:');
  console.log(`   GET  http://localhost:${PORT}/api/ping`);
  console.log(`   GET  http://localhost:${PORT}/api/demo`);
  console.log(`   GET  http://localhost:${PORT}/api/dashboard`);
  console.log(`   GET  http://localhost:${PORT}/api/goals`);
  console.log(`   GET  http://localhost:${PORT}/api/analytics`);
  console.log(`   GET  http://localhost:${PORT}/api/calendar`);
  console.log('');
  console.log('💝 Your compassionate progress companion is ready!');
  console.log('🌟 Start tracking your goals and building amazing habits!');
});

module.exports = app;