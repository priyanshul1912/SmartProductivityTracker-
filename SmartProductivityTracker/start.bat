@echo off
title Smart Productivity Tracker - MERN Stack
echo.
echo ============================================================
echo   Smart Productivity Tracker - MERN Stack (FocusFlow)
echo ============================================================
echo.
echo [1] Starting Backend (Express + MongoDB) on port 5000...
start "SPT Backend" cmd /k "cd /d %~dp0backend && npm install && npm start"

echo [2] Starting Frontend (React + Vite) on port 3000...
timeout /t 3 /nobreak > nul
start "SPT Frontend" cmd /k "cd /d %~dp0frontend && npm install && npm run dev"

echo.
echo Both servers are starting in separate windows.
echo   Backend API : http://localhost:5000
echo   Frontend App: http://localhost:3000
echo.
echo Opening app in browser in 8 seconds...
timeout /t 8 /nobreak > nul
start "" "http://localhost:3000"
echo.
echo Done! Press any key to close this window.
pause
