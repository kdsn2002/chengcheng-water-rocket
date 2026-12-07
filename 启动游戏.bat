@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js 18 or newer was not found.
  echo Install Node.js from https://nodejs.org/ and run this file again.
  pause
  exit /b 1
)
if not exist "node_modules\.bin\vite.cmd" (
  echo Installing or repairing project dependencies...
  call npm install
  if errorlevel 1 (
    echo ERROR: npm install failed.
    pause
    exit /b 2
  )
)
if not exist "node_modules\.bin\vite.cmd" (
  echo ERROR: Vite is still missing after npm install.
  echo Please check the npm output above.
  pause
  exit /b 3
)
echo Starting Chengcheng Water Rocket Simulator...
call npm run dev
pause
