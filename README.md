# Daily Progress Report (DPR) Backend 🌟

A compassionate and motivational backend API for tracking daily goals, building habits, and celebrating progress. Built with Node.js, Express, and MongoDB.

## ✨ Features

### 🎯 Goal Management
- Create, update, and manage daily/weekly/monthly goals
- Track streaks and completion rates
- Categorize goals (Creative, Learning, Health, Work, Personal, Social)
- Soft delete with archive functionality

### 📊 Smart Analytics
- Weekly and monthly completion trends
- Streak tracking (current and best streaks)
- Category-based performance insights
- Habit-forming metrics and consistency scores
- Motivational insights based on progress

### 📅 Calendar & Reflection
- Daily progress tracking with visual calendar
- Mood tracking with 5 emotional states
- Daily reflections and highlights
- Motivational messages based on completion and mood
- Historical data visualization

### 🏆 Achievement System
- Dynamic badge system with 12+ achievements
- Streak-based rewards (3-day, 7-day, 30-day streaks)
- Completion milestones and consistency rewards
- Special achievements for early birds, night owls, and reflection masters

### 💝 Motivational Support
- Context-aware encouraging messages
- Mood-based motivational responses
- Celebration of progress and gentle support for difficult days
- Warm, compassionate UI copy throughout

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Installation

1. **Clone and setup:**
```bash
git clone <your-repo-url>
cd dpr-backend
npm run setup
```

2. **Configure environment:**
```bash
# Copy and edit .env file
cp .env.example .env
# Edit .env with your MongoDB connection string
```

3. **Start the server:**
```bash
# Development mode
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`

### Database Initialization

The setup script automatically initializes your database with:
- ✅ Default achievement definitions
- 📝 Sample goals to get you started
- 📊 Sample progress data for demonstration
- 🎉 Motivational messages and insights

## 📡 API Endpoints

### Dashboard
- `GET /api/dashboard` - Get today's targets, achievements, and progress
- `POST /api/dashboard/targets/:targetId/toggle` - Toggle target completion

### Goals Management
- `GET /api/goals` - Get all active goals
- `POST /api/goals` - Create a new goal
- `PATCH /api/goals/:goalId` - Update a goal
- `DELETE /api/goals/:goalId` - Archive a goal
- `POST /api/goals/:goalId/toggle` - Toggle goal active status

### Analytics & Insights
- `GET /api/analytics` - Comprehensive analytics dashboard
- `GET /api/analytics/weekly` - Weekly completion data
- `GET /api/analytics/monthly` - Monthly trends

### Calendar & Reflection
- `GET /api/calendar` - Get calendar data for a month
- `GET /api/calendar/day/:date` - Get specific day data
- `POST /api/calendar/day/:date/reflection` - Save daily reflection
- `POST /api/calendar/day/:date/mood` - Update mood
- `POST /api/calendar/day/:date/highlights` - Add daily highlight
- `GET /api/calendar/mood-insights` - Mood tracking insights

## 🏗️ Project Structure

```
dpr-backend/
├── controllers/          # Business logic
│   ├── dashboardController.js
│   ├── goalsController.js
│   ├── analyticsController.js
│   └── calendarController.js
├── models/              # MongoDB schemas
│   ├── Goal.js
│   ├── DayEntry.js
│   └── Achievement.js
├── routes/              # API route definitions
│   ├── dashboard.js
│   ├── goals.js
│   ├── analytics.js
│   └── calendar.js
├── scripts/             # Utility scripts
│   └── initializeDatabase.js
├── server.js            # Main application entry
└── package.json
```

## 💡 Key Features Explained

### Motivational Messaging System
The app includes an extensive motivational messaging system that:
- Responds to completion rates with appropriate encouragement
- Adapts messages based on mood (excellent, good, okay, difficult, challenging)
- Provides different support for high performers vs. those struggling
- Celebrates achievements and offers gentle support during tough times

### Smart Achievement System
Achievements are automatically awarded based on:
- **Streak Achievements**: 3-day, 7-day, 30-day streaks
- **Completion Milestones**: Perfect days, consistency champions
- **Special Behaviors**: Early bird, night owl, reflection guru
- **Progress Milestones**: Goal creation, highlight collection

### Habit-Forming Analytics
Analytics focus on building sustainable habits:
- **Consistency Score**: Measures regular completion over time
- **Improvement Areas**: Identifies categories or days needing attention
- **Strengths**: Highlights what's working well
- **Trend Analysis**: Shows progress patterns over weeks and months

## 🎨 Design Philosophy

This backend is designed to be:
- **Compassionate**: Gentle support during difficult times
- **Motivational**: Celebrating progress and encouraging growth
- **Habit-Focused**: Analytics that support long-term habit formation
- **Flexible**: Adapts to different goal types and user patterns
- **Encouraging**: Positive reinforcement throughout the journey

## 🛠️ Development

### Environment Variables
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/dpr-app
PING_MESSAGE=Hello from DPR Backend!
JWT_SECRET=your-super-secret-jwt-key-change-in-production
FRONTEND_URL=http://localhost:3000
```

### Available Scripts
- `npm run dev` - Start development server with hot reload
- `npm run start` - Start production server
- `npm run init-db` - Initialize database with sample data
- `npm run setup` - Full setup (install + init database)

## 🤝 Contributing

This is a personal project, but suggestions and improvements are welcome!

## 📄 License

MIT License - feel free to use this for your own progress tracking needs!

---

## 🌟 Motivational Note

Remember: **Progress, not perfection!** This app is designed to be your compassionate companion on your journey of growth. Every small step counts, every day is a new opportunity, and you're stronger than you know! 💪✨

*"The secret of getting ahead is getting started. The secret of getting started is breaking your complex overwhelming tasks into small manageable tasks, and starting on the first one."* - Mark Twain