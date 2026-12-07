@echo off
setlocal
cd /d "%~dp0"

if not exist "dist\index.html" (
  echo The offline game file is not ready yet.
  echo In GitHub Desktop, click Fetch origin, then Pull origin.
  echo Wait for the repository update and run this file again.
  pause
  exit /b 1
)

echo Starting Chengcheng Water Rocket on this computer only...

where py >nul 2>nul
if not errorlevel 1 (
  py -3 -c "import sys; assert sys.version_info >= (3,7)" >nul 2>nul
  if not errorlevel 1 goto START_PY
)

where python >nul 2>nul
if not errorlevel 1 (
  python -c "import sys; assert sys.version_info >= (3,7)" >nul 2>nul
  if not errorlevel 1 goto START_PYTHON
)

echo Python was not found. Opening the standalone offline HTML file.
start "" "%~dp0dist\index.html"
exit /b 0

:START_PY
start "Water Rocket Local Server" /min py -3 -m http.server 5173 --bind 127.0.0.1 --directory "%~dp0dist"
goto OPEN_BROWSER

:START_PYTHON
start "Water Rocket Local Server" /min python -m http.server 5173 --bind 127.0.0.1 --directory "%~dp0dist"

:OPEN_BROWSER
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:5173/"
echo.
echo The game is running locally. No internet connection is used by the game.
echo Keep the small local server window open while playing.
