#!/bin/bash
# Build Electron app with bundled Python backend

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

echo "=== AI Agent Builder - Electron Build Script ==="

# Step 1: Build Frontend
echo "Step 1: Building frontend..."
cd "$PROJECT_DIR/src/frontend"

if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
fi

echo "Building React frontend..."
npm run build

# Step 2: Bundle Python Runtime
echo ""
echo "Step 2: Bundling Python runtime..."
bash "$SCRIPT_DIR/bundle-python.sh"

# Step 3: Prepare Electron
echo ""
echo "Step 3: Preparing Electron..."
cd "$PROJECT_DIR/electron"

if [ ! -d "node_modules" ]; then
    echo "Installing Electron dependencies..."
    npm install
fi

# Step 4: Build Electron App
echo ""
echo "Step 4: Building Electron application..."
echo "Select target platform:"
echo "  1) Current platform only"
echo "  2) Windows"
echo "  3) macOS"
echo "  4) Linux"
echo "  5) All platforms"
read -p "Enter choice (1-5): " choice

case $choice in
    1)
        npm run build
        ;;
    2)
        npm run build:win
        ;;
    3)
        npm run build:mac
        ;;
    4)
        npm run build:linux
        ;;
    5)
        npm run build:win
        npm run build:mac
        npm run build:linux
        ;;
    *)
        echo "Invalid choice. Building for current platform..."
        npm run build
        ;;
esac

echo ""
echo "=== Build Complete ==="
echo "Installers are available in: $PROJECT_DIR/electron/dist"
echo ""
echo "Distribution notes:"
echo "  - The app includes a bundled Python runtime"
echo "  - No external LLM dependencies are included"
echo "  - Configure corporate LLM endpoints via corporate_config.json"
echo "  - See corporate_config.example.json for configuration template"
