@echo off
echo ==========================================
echo   Boosto BD Management - Auto Start
echo ==========================================
echo.

REM Check if Node.js is installed
node -v >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed!
    echo Please download and install Node.js from:
    echo https://nodejs.org/en/download/
    echo.
    pause
    exit /b 1
)

echo [OK] Node.js found.
node -v
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo [INFO] Installing dependencies... This may take a few minutes.
    echo.
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install failed!
        pause
        exit /b 1
    )
    echo.
    echo [OK] Dependencies installed successfully!
) else (
    echo [OK] Dependencies already installed.
)

echo.
echo [INFO] Starting the app...
echo [INFO] The app will open in your browser at http://localhost:3000
echo [INFO] Press Ctrl+C to stop
echo.

REM Start the app
call npm start

REM If npm start fails, keep window open
if errorlevel 1 (
    echo.
    echo [ERROR] Failed to start the app.
    pause
)
