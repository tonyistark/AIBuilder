#!/bin/bash

# AI Agent Builder Production Launcher
# This script launches the Electron app in a way that allows it to access system Python

export NODE_ENV=production
export PYTHON_PATH=/opt/homebrew/bin/python3.11

# Kill any existing instances
pkill -f "AI Agent Builder" 2>/dev/null

# Launch the app
cd "$(dirname "$0")"
open "dist/mac-arm64/AI Agent Builder.app"

echo "AI Agent Builder launched in production mode"
echo "Backend will start on port 7861"
echo ""
echo "Note: This app requires Python 3.11 and Langflow to be installed"
echo "The app will use Python at: $PYTHON_PATH"
