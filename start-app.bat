@echo off
setlocal
cd /d "%~dp0"

echo Starting SkillQuest...
echo Client: http://localhost:5173
echo API:    http://localhost:5000/api/health
echo.

start "SkillQuest API" cmd /k "npm run dev --prefix server"
start "SkillQuest Client" cmd /k "npm run dev --prefix client"

echo Two terminal windows were opened. Keep them running while using the website.
