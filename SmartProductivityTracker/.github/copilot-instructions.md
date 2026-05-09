<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Smart Productivity Tracker – Copilot Instructions

## Project Overview
This is a **vanilla HTML/CSS/JavaScript** web application with no build tools or framework dependencies.
It runs directly in any browser by opening `index.html`.

## Architecture
- `index.html` – Single-page app shell with sidebar, topbar, and page containers
- `css/style.css` – All styles (CSS custom properties, responsive layout)
- `js/data.js` – localStorage persistence layer and data helpers (loaded first)
- `js/burnout.js` – Burnout risk detection algorithm (depends on data.js)
- `js/timer.js` – Pomodoro timer module (depends on burnout.js, data.js)
- `js/tasks.js` – Task CRUD module
- `js/breaks.js` – Break management module
- `js/analytics.js` – Analytics and charts (pure CSS bar charts)
- `js/suggestions.js` – AI-style suggestion engine
- `js/dashboard.js` – Dashboard rendering
- `js/app.js` – Navigation, settings, and app bootstrap (loaded last)

## Key Conventions
- All data is stored in `localStorage` under the key `spt_data_v1`
- `AppData` is the global state object (from data.js)
- `persist()` saves AppData to localStorage
- Modules are self-contained IIFEs returning a public API object
- Page rendering functions always take a `container` DOM element
- `showToast(message, type)` for user feedback
- `navigateTo(page)` for SPA navigation
- `Burnout.updateUI()` must be called after any state changes
- `renderDashboard()` refreshes the dashboard
