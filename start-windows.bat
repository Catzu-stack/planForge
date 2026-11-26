@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Install Node.js 22 or newer from https://nodejs.org/ then try again.
  pause
  exit /b 1
)
echo Open http://127.0.0.1:3000 in your browser. If you changed PORT, use that port.
npm start
pause
