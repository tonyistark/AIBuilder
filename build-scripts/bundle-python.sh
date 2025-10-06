#!/bin/bash
# Bundle Python runtime for Electron app
# This script creates a standalone Python environment for distribution

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
BUILD_DIR="$PROJECT_DIR/python-runtime"

echo "=== AI Agent Builder - Python Runtime Bundler ==="
echo "Project directory: $PROJECT_DIR"
echo "Build directory: $BUILD_DIR"

# Clean previous build
if [ -d "$BUILD_DIR" ]; then
    echo "Cleaning previous build..."
    rm -rf "$BUILD_DIR"
fi

mkdir -p "$BUILD_DIR"

# Detect platform
if [[ "$OSTYPE" == "darwin"* ]]; then
    PLATFORM="macos"
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    PLATFORM="linux"
elif [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    PLATFORM="windows"
else
    echo "Unsupported platform: $OSTYPE"
    exit 1
fi

echo "Platform: $PLATFORM"

# Check for uv
if ! command -v uv &> /dev/null; then
    echo "Error: uv is not installed. Please install it first:"
    echo "  curl -LsSf https://astral.sh/uv/install.sh | sh"
    exit 1
fi

# Create virtual environment using uv
echo "Creating Python virtual environment..."
cd "$PROJECT_DIR"
uv venv "$BUILD_DIR/venv" --python 3.11

# Activate virtual environment
if [ "$PLATFORM" == "windows" ]; then
    source "$BUILD_DIR/venv/Scripts/activate"
else
    source "$BUILD_DIR/venv/bin/activate"
fi

# Install dependencies from corporate pyproject.toml
echo "Installing dependencies..."
if [ -f "$PROJECT_DIR/pyproject.corporate.toml" ]; then
    echo "Using corporate configuration..."
    cp "$PROJECT_DIR/pyproject.corporate.toml" "$PROJECT_DIR/pyproject.toml.backup"
    uv pip install -e "$PROJECT_DIR" --config-settings pyproject.toml="$PROJECT_DIR/pyproject.corporate.toml"
else
    echo "Warning: pyproject.corporate.toml not found, using default pyproject.toml"
    uv pip install -e "$PROJECT_DIR"
fi

# Copy Python executable and libraries
echo "Copying Python runtime..."
if [ "$PLATFORM" == "windows" ]; then
    cp -r "$BUILD_DIR/venv/Scripts" "$BUILD_DIR/python"
    cp -r "$BUILD_DIR/venv/Lib" "$BUILD_DIR/python/Lib"
else
    mkdir -p "$BUILD_DIR/python/bin"
    mkdir -p "$BUILD_DIR/python/lib"

    cp "$BUILD_DIR/venv/bin/python"* "$BUILD_DIR/python/bin/"
    cp -r "$BUILD_DIR/venv/lib/python"* "$BUILD_DIR/python/lib/"
fi

# Clean up unnecessary files
echo "Cleaning up..."
find "$BUILD_DIR" -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
find "$BUILD_DIR" -type f -name "*.pyc" -delete 2>/dev/null || true
find "$BUILD_DIR" -type d -name "tests" -exec rm -rf {} + 2>/dev/null || true
find "$BUILD_DIR" -type d -name ".pytest_cache" -exec rm -rf {} + 2>/dev/null || true

# Remove virtual environment source (keep only the bundled python)
rm -rf "$BUILD_DIR/venv"

# Restore backup if created
if [ -f "$PROJECT_DIR/pyproject.toml.backup" ]; then
    mv "$PROJECT_DIR/pyproject.toml.backup" "$PROJECT_DIR/pyproject.toml"
fi

# Calculate size
BUNDLE_SIZE=$(du -sh "$BUILD_DIR" | cut -f1)
echo "=== Build Complete ==="
echo "Python runtime bundled to: $BUILD_DIR"
echo "Bundle size: $BUNDLE_SIZE"
echo ""
echo "Next steps:"
echo "  1. Build the Electron app: cd electron && npm run build"
echo "  2. The Python runtime will be included in the final package"
