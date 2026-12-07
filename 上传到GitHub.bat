@echo off
setlocal
cd /d "%~dp0"
where git >nul 2>nul
if errorlevel 1 (
  echo ERROR: Git was not found. Install Git first.
  pause
  exit /b 1
)
if not exist ".git" git init
git add .
git commit -m "Initial responsive water rocket simulator prototype"
git branch -M main
set /p REPO_URL=Paste the empty GitHub repository URL (https://github.com/OWNER/chengcheng-water-rocket.git):
if "%REPO_URL%"=="" (
  echo No repository URL entered. Local Git project is ready.
  pause
  exit /b 0
)
git remote get-url origin >nul 2>nul
if errorlevel 1 (
  git remote add origin "%REPO_URL%"
) else (
  git remote set-url origin "%REPO_URL%"
)
git push -u origin main
pause
