@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"

echo ========================================================
echo   CivicConnect - Smart City Utilities Setup (Windows)
echo ========================================================

where java >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Java 17+ is required on PATH. Install JDK 17+ and retry.
  exit /b 1
)
where node >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Node.js 18+ is required on PATH.
  exit /b 1
)
where npm >nul 2>&1
if errorlevel 1 (
  echo [ERROR] npm is required on PATH.
  exit /b 1
)
where mysql >nul 2>&1
if errorlevel 1 (
  echo [WARN] mysql CLI not found on PATH. Ensure MySQL 8 is installed or use Docker.
) else (
  echo [OK] MySQL CLI detected.
)

set "MVN_CMD=mvn"
where mvn >nul 2>&1
if errorlevel 1 (
  for /f "delims=" %%F in ('dir /s /b "%USERPROFILE%\.m2\wrapper\dists\mvn.cmd" 2^>nul') do set "MVN_CMD=%%F"
)

if not exist ".env" (
  copy ".env.example" ".env" >nul
  echo [INFO] Created .env from .env.example. Edit .env to set your MySQL DB_PASSWORD if needed.
)

if not exist "logs" mkdir "logs"

echo [1/3] Compiling and testing Spring Boot backend...
cd /d "%~dp0backend"
call "%MVN_CMD%" test package -DskipTests=false
if errorlevel 1 (
  echo [ERROR] Backend Maven build/test failed.
  exit /b 1
)

echo [2/3] Installing React frontend dependencies...
cd /d "%~dp0frontend"
call npm install --no-fund --no-audit
if errorlevel 1 (
  echo [ERROR] Frontend npm install failed.
  exit /b 1
)

echo [3/3] Building frontend production bundle...
call npm run build
if errorlevel 1 (
  echo [ERROR] Frontend production build failed.
  exit /b 1
)

echo [SUCCESS] CivicConnect setup complete. Run start.bat to launch frontend & backend.
exit /b 0
