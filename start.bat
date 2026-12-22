@echo off
setlocal
cd /d "%~dp0"

echo Starting AI-Based Refugee Assistant...
echo.

if not exist "backend\.env" if exist "backend\.env.example" (
  copy /Y "backend\.env.example" "backend\.env" >nul
)

if not exist "frontend\.env" if exist "frontend\.env.example" (
  copy /Y "frontend\.env.example" "frontend\.env" >nul
)

if not exist "backend\node_modules" (
  echo Installing backend dependencies...
  pushd backend
  call npm install
  popd
)

if not exist "frontend\node_modules" (
  echo Installing frontend dependencies...
  pushd frontend
  call npm install
  popd
)

echo Launching backend server on http://localhost:5001 ...
start "AI-Based Refugee Assistant - Backend" cmd /k "cd /d "%~dp0backend" && npm run dev"

echo Launching frontend server on http://localhost:5174 ...
start "AI-Based Refugee Assistant - Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev -- --port 5174"

timeout /t 4 /nobreak >nul
start "" "http://localhost:5174"
