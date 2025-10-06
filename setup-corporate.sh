#!/bin/bash
# AI Agent Builder - Corporate Setup Script
# Quick setup for corporate deployment

set -e

echo "╔════════════════════════════════════════════════════════════╗"
echo "║                                                            ║"
echo "║          AI Agent Builder - Corporate Setup                ║"
echo "║                                                            ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Check prerequisites
echo "Checking prerequisites..."

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed"
    echo "   Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi
NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ required (found: $(node --version))"
    exit 1
fi
echo "✅ Node.js $(node --version)"

# Check Python
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed"
    echo "   Please install Python 3.10+ from https://www.python.org/"
    exit 1
fi
echo "✅ Python $(python3 --version)"

# Check uv
if ! command -v uv &> /dev/null; then
    echo "❌ uv is not installed"
    echo "   Installing uv package manager..."
    curl -LsSf https://astral.sh/uv/install.sh | sh
    export PATH="$HOME/.cargo/bin:$PATH"
    if ! command -v uv &> /dev/null; then
        echo "❌ Failed to install uv. Please install manually:"
        echo "   https://docs.astral.sh/uv/getting-started/installation/"
        exit 1
    fi
fi
echo "✅ uv $(uv --version)"

echo ""
echo "─────────────────────────────────────────────────────────────"
echo ""

# Setup configuration
echo "Setting up configuration files..."

if [ ! -f "$SCRIPT_DIR/corporate_config.json" ]; then
    echo "Creating corporate_config.json..."
    cp "$SCRIPT_DIR/corporate_config.example.json" "$SCRIPT_DIR/corporate_config.json"
    echo "✅ Created corporate_config.json"
    echo ""
    echo "⚠️  IMPORTANT: Edit corporate_config.json with your LLM endpoint:"
    echo "   nano corporate_config.json"
else
    echo "✅ corporate_config.json already exists"
fi

if [ ! -f "$SCRIPT_DIR/.env" ]; then
    echo "Creating .env file..."
    cp "$SCRIPT_DIR/.env.corporate.example" "$SCRIPT_DIR/.env"
    echo "✅ Created .env"
    echo ""
    echo "⚠️  IMPORTANT: Edit .env with your API keys:"
    echo "   nano .env"
else
    echo "✅ .env already exists"
fi

echo ""
echo "─────────────────────────────────────────────────────────────"
echo ""

# Offer to edit config
read -p "Would you like to edit the corporate config now? (y/N) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    ${EDITOR:-nano} "$SCRIPT_DIR/corporate_config.json"
fi

read -p "Would you like to edit the environment file now? (y/N) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    ${EDITOR:-nano} "$SCRIPT_DIR/.env"
fi

echo ""
echo "─────────────────────────────────────────────────────────────"
echo ""

# Ask what to do next
echo "What would you like to do?"
echo "  1) Test in development mode"
echo "  2) Build Electron app for distribution"
echo "  3) Exit (I'll configure manually)"
echo ""
read -p "Enter choice (1-3): " choice

case $choice in
    1)
        echo ""
        echo "Starting development mode..."
        echo ""

        # Install backend dependencies
        echo "Installing Python dependencies..."
        cd "$SCRIPT_DIR"
        uv venv venv
        source venv/bin/activate 2>/dev/null || source venv/Scripts/activate
        uv pip install -e .

        echo ""
        echo "Installing frontend dependencies..."
        cd "$SCRIPT_DIR/src/frontend"
        npm install

        echo ""
        echo "Installing Electron dependencies..."
        cd "$SCRIPT_DIR/electron"
        npm install

        echo ""
        echo "✅ Setup complete!"
        echo ""
        echo "To start the development server:"
        echo "  cd $SCRIPT_DIR/electron"
        echo "  npm run dev"
        echo ""
        ;;

    2)
        echo ""
        echo "Building Electron application..."
        bash "$SCRIPT_DIR/build-scripts/build-electron.sh"
        ;;

    3)
        echo ""
        echo "Setup files created. Next steps:"
        echo ""
        echo "1. Configure your corporate LLM endpoint:"
        echo "   nano corporate_config.json"
        echo ""
        echo "2. Set your API keys:"
        echo "   nano .env"
        echo ""
        echo "3. Build the application:"
        echo "   ./build-scripts/build-electron.sh"
        echo ""
        echo "4. See DEPLOYMENT.md for detailed instructions"
        echo ""
        ;;

    *)
        echo "Invalid choice. Exiting."
        exit 1
        ;;
esac

echo ""
echo "─────────────────────────────────────────────────────────────"
echo ""
echo "📚 Documentation:"
echo "   - DEPLOYMENT.md - Complete deployment guide"
echo "   - CORPORATE_MIGRATION_SUMMARY.md - Migration overview"
echo ""
echo "🔧 Need help? See troubleshooting section in DEPLOYMENT.md"
echo ""
