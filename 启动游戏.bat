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

if not exist "scripts\local_server.py" (
  echo The updated local server is missing.
  echo Please click Fetch origin, then Pull origin in GitHub Desktop.
  pause
  exit /b 1
)

echo Starting Chengcheng Water Rocket with browser cache disabled...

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

echo Python 3.7 or newer was not found.
echo Opening the standalone offline HTML file directly.
start "" "%~dp0dist\index.html"
exit /b 0

:START_PY
start "Water Rocket Local Server" /min py -3 "%~dp0scripts\local_server.py"
goto END

:START_PYTHON
start "Water Rocket Local Server" /min python "%~dp0scripts\local_server.py"

:END
echo.
echo The game opens automatically in your browser.
echo Keep the local server window open while playing.
