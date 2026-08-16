#!/bin/bash

echo "=========================================="
echo "  Boosto BD Management - Auto Start"
echo "=========================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "[ERROR] Node.js is not installed!"
    echo "Please install Node.js first:"
    echo "  - Mac: brew install node"
    echo "  - Linux: sudo apt install nodejs npm"
    echo "  - Or download from: https://nodejs.org/en/download/"
    echo ""
    read -p "Press Enter to exit..."
    exit 1
fi

echo "[OK] Node.js found: $(node -v)"
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "[INFO] Installing dependencies... This may take a few minutes."
    echo ""
    npm install
    if [ $? -ne 0 ]; then
        echo ""
        echo "[ERROR] npm install failed!"
        read -p "Press Enter to exit..."
        exit 1
    fi
    echo ""
    echo "[OK] Dependencies installed successfully!"
else
    echo "[OK] Dependencies already installed."
fi

echo ""
echo "[INFO] Starting the app..."
echo "[INFO] The app will open in your browser at http://localhost:3000"
echo "[INFO] Press Ctrl+C to stop"
echo ""

# Start the app
npm start

# If npm start fails
if [ $? -ne 0 ]; then
    echo ""
    echo "[ERROR] Failed to start the app."
    read -p "Press Enter to exit..."
fi
