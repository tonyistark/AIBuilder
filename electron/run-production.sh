#!/bin/bash

# AI Agent Builder - Production Mode Runner
# Runs Electron directly (not packaged) with production settings

cd "$(dirname "$0")"

# Kill any existing instances
pkill -f "langflow run" 2>/dev/null
pkill -f "AI Agent Builder" 2>/dev/null
pkill -f "Electron" 2>/dev/null

echo "Starting AI Agent Builder in production mode..."
echo "Python: /opt/homebrew/bin/python3.11"
echo "Backend: http://localhost:7861"
echo "Frontend: Bundled production build"
echo ""

export NODE_ENV=production
export PYTHON_PATH=/opt/homebrew/bin/python3.11

# Run Electron directly with the main.js
npx electron .
