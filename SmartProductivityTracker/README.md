# Smart Productivity Tracker with Burnout Detection (MERN Stack)

A full-stack **MERN** (MongoDB, Express, React, Node.js) productivity tracking system with burnout detection, Pomodoro timer, analytics, and smart suggestions.

## 🚀 Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/try/download/community) (local) **or** a MongoDB Atlas URI

### Run the App

**Windows — double-click `start.bat`** *(installs dependencies and starts both servers)*

Or manually:

```bash
# Terminal 1 – Backend
cd backend
npm install
npm start         # runs on http://localhost:5000

# Terminal 2 – Frontend
cd frontend
npm install
npm run dev       # runs on http://localhost:3000
```

Open **http://localhost:3000** in your browser.

### MongoDB Setup
Edit `backend/.env` to point to your MongoDB instance:
```
MONGO_URI=mongodb://localhost:27017/smartproductivitytracker
PORT=5000
```

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Styling | Custom CSS (no UI library) |

## ✨ Features

| Feature | Description |
|---|---|
| 📊 **Dashboard** | Real-time overview of work time, tasks, breaks, and burnout risk |
| ✅ **Task Manager** | Add, complete, filter tasks by priority and category |
| ⏱ **Pomodoro Timer** | Customizable focus sessions with automatic break prompts |
| ☕ **Break Manager** | 6 break types with countdown timers and break history |
| 📈 **Analytics** | Weekly charts, heatmaps, session logs, burnout factor analysis |
| 💡 **Suggestions** | Smart recommendations based on your work patterns |
| 🔥 **Burnout Detection** | 5-factor algorithm detecting overwork, low breaks, stress signals |
| ⚙️ **Settings** | Customize work hours, Pomodoro durations, notification preferences |

## 📁 Project Structure

```
SmartProductivityTracker/
├── start.bat                  ← Windows quick-start
├── backend/
│   ├── server.js              ← Express server
│   ├── .env                   ← MongoDB URI config
│   ├── models/
│   │   ├── Task.js
│   │   ├── WorkSession.js
│   │   ├── BreakLog.js
│   │   └── DailyStat.js
│   └── routes/
│       ├── tasks.js
│       ├── sessions.js
│       ├── breaks.js
│       └── stats.js
└── frontend/
    ├── vite.config.js
    └── src/
        ├── App.jsx            ← Root component + navigation
        ├── api.js             ← Axios API calls
        ├── index.css          ← All styles
        ├── context/
        │   └── ToastContext.jsx
        ├── pages/
        │   ├── Dashboard.jsx
        │   ├── Tasks.jsx
        │   ├── Timer.jsx
        │   ├── Breaks.jsx
        │   ├── Analytics.jsx
        │   ├── Suggestions.jsx
        │   └── Settings.jsx
        └── utils/
            └── burnout.js     ← Burnout algorithm
```

## 🧠 Burnout Detection Algorithm

Score (0–100%) computed from 5 weighted factors:
1. **Continuous Work (30%)** — Time worked without any break
2. **Break Ratio (25%)** — Break time vs. total active time (ideal ≥15%)
3. **Overwork (20%)** — Hours beyond daily goal
4. **Task Stress (15%)** — Pending high-priority tasks
5. **Weekly Pattern (10%)** — 7-day average work hours

Risk levels: ✅ Low · ⚠️ Moderate · 🔥 High · 🚨 Critical

A modern, browser-based productivity tracking system that helps users manage daily work habits, detect burnout risk, and improve overall well-being.

## 🚀 Quick Start

**No installation required!** Simply open `index.html` in your browser:

- **Windows:** Double-click `index.html`, or right-click → Open with → Chrome/Edge/Firefox
- **Run via script:** Double-click `start.bat` (Windows)
- **VS Code:** Right-click `index.html` → Open with Live Server (if extension installed)

## ✨ Features

| Feature | Description |
|---|---|
| 📊 **Dashboard** | Real-time overview of work time, tasks, breaks, and burnout risk |
| ✅ **Task Manager** | Add, complete, filter and track tasks by priority and category |
| ⏱ **Pomodoro Timer** | Customizable focus sessions with automatic break prompts |
| ☕ **Break Manager** | 6 break types with countdown timers and break history |
| 📈 **Analytics** | Weekly charts, heatmaps, session logs, and burnout factor analysis |
| 💡 **Smart Suggestions** | Personalized recommendations based on your work patterns |
| 🔥 **Burnout Detection** | Multi-factor algorithm detecting overwork, low breaks, stress signals |
| ⚙️ **Settings** | Customize work hours, Pomodoro durations, and notification preferences |

## 🧠 Burnout Detection Algorithm

The burnout risk score (0–100%) is computed from 5 weighted factors:

1. **Continuous Work (30%)** – Time worked without any break
2. **Break Ratio (25%)** – Break time vs. total active time (ideal: 15%)
3. **Overwork (20%)** – Hours exceeded beyond daily goal
4. **Task Stress (15%)** – Number of pending high-priority tasks
5. **Weekly Pattern (10%)** – Average daily work over the past 7 days

Risk levels: ✅ Low (0–24%) · ⚠️ Moderate (25–49%) · 🔥 High (50–74%) · 🚨 Critical (75–100%)

## 📁 Project Structure

```
SmartProductivityTracker/
├── index.html              # App shell
├── start.bat               # Windows quick-start script
├── css/
│   └── style.css           # All styles
├── js/
│   ├── data.js             # Data layer (localStorage)
│   ├── burnout.js          # Burnout detection algorithm
│   ├── timer.js            # Pomodoro timer
│   ├── tasks.js            # Task management
│   ├── breaks.js           # Break manager
│   ├── analytics.js        # Analytics & charts
│   ├── suggestions.js      # Smart suggestions engine
│   ├── dashboard.js        # Dashboard rendering
│   └── app.js              # App bootstrap & navigation
└── .github/
    └── copilot-instructions.md
```

## 💾 Data Storage

All data is stored locally in your browser's `localStorage` (key: `spt_data_v1`). No server or account required. Export your data as JSON from the **Settings** page.

## 🎯 Objectives Addressed

- ✅ Track daily work activities (tasks, time, breaks)
- ✅ Visualize how time is spent during the day
- ✅ Identify productivity patterns (focus vs. distraction indicators)
- ✅ Detect signs of tiredness or burnout at an early stage
- ✅ Give simple suggestions and reminders to improve work habits
- ✅ Help maintain a balance between work and rest
- ✅ Improve productivity while keeping users stress-free

## 🖥️ Browser Support

Works in all modern browsers: Chrome, Edge, Firefox, Safari (ES6+, localStorage required).
