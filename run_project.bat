@echo off
title Launching Sandip University Student Management System
echo ============================================================
echo Starting Sandip University Student Management System
echo ============================================================
echo.
echo Starting Backend API Server (Port 5000)...
start "SMS Backend Server" cmd /k "cd /d C:\Users\VICTUS\OneDrive\Documents\nakul\backend && node server.js"

echo Starting Frontend Web App (Port 3000)...
start "SMS Frontend App" cmd /k "cd /d C:\Users\VICTUS\OneDrive\Documents\nakul\frontend && npm run dev"

echo.
echo Both servers launching!
echo Application will be available at: http://localhost:3000
echo.
pause
