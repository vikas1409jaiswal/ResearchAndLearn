@echo off
title Research and Learn
cd /d "%~dp0"
if /I "%1"=="rebuild" rmdir /s /q dist 2>nul
if not exist "dist\index.html" (
  echo Building all courses - first run takes about a minute...
  call npm run build:all
  if errorlevel 1 ( echo Build failed. & pause & exit /b 1 )
)
node tools\serve.cjs 4300
pause
