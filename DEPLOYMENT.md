# AI Agent Builder - Corporate Deployment Guide

This guide covers deploying AI Agent Builder as a standalone Electron application for corporate environments.

## Overview

AI Agent Builder (corporate edition) is a rebranded version of Langflow that:
- ✅ Removes all third-party cloud LLM dependencies
- ✅ Supports corporate-approved LLM endpoints
- ✅ Includes local model support (llama.cpp, sentence-transformers)
- ✅ Bundles Python runtime for standalone deployment
- ✅ Packages as Electron desktop app (Windows, macOS, Linux)

## Prerequisites

### Development Environment
- **Node.js** 18+ (for building frontend and Electron)
- **Python** 3.10-3.13
- **uv** package manager ([installation](https://docs.astral.sh/uv/getting-started/installation/))
- **Git**

### System Requirements
- **RAM**: 8GB minimum, 16GB recommended
- **Disk Space**: 2GB for build tools, 500MB-1GB per platform build
- **OS**: macOS, Windows 10+, or Linux

## Build Process

### 1. Configure for Corporate Use

Copy the corporate configuration template:
```bash
cp corporate_config.example.json corporate_config.json
```

Edit `corporate_config.json` to configure your corporate LLM endpoints:
```json
{
  "corporate_settings": {
    "llm_endpoints": [
      {
        "name": "Corporate LLM",
        "url": "https://llm.internal.company.com/v1/chat/completions",
        "api_key_env_var": "CORPORATE_LLM_API_KEY",
        "models": ["gpt-4-corporate"],
        "default_model": "gpt-4-corporate"
      }
    ]
  }
}
```

### 2. Environment Configuration

Copy the corporate environment template:
```bash
cp .env.corporate.example .env
```

Configure environment variables:
```bash
# Corporate LLM Settings
CORPORATE_LLM_API_KEY=your-api-key-here
CORPORATE_LLM_ENDPOINT=https://llm.internal.company.com/v1/chat/completions

# Proxy Settings (if needed)
HTTP_PROXY=http://proxy.company.com:8080
HTTPS_PROXY=https://proxy.company.com:8443
```

### 3. Build the Application

#### Quick Build (Current Platform)
```bash
chmod +x build-scripts/build-electron.sh
./build-scripts/build-electron.sh
```

#### Manual Build Process

**Step 1: Build Frontend**
```bash
cd src/frontend
npm install
npm run build
```

**Step 2: Bundle Python Runtime**
```bash
./build-scripts/bundle-python.sh
```

**Step 3: Build Electron App**
```bash
cd electron
npm install

# Build for current platform
npm run build

# Or build for specific platform
npm run build:win   # Windows
npm run build:mac   # macOS
npm run build:linux # Linux
```

### 4. Distribution

Build artifacts are located in `electron/dist/`:

- **Windows**: `AI Agent Builder Setup X.X.X.exe`
- **macOS**: `AI Agent Builder-X.X.X.dmg`
- **Linux**: `AI Agent Builder-X.X.X.AppImage` and `.deb`

## Corporate Deployment

### Installation

1. **Distribute the installer** to users via your standard software deployment tools
2. **Provide corporate config** - Either:
   - Bundle `corporate_config.json` in the installer
   - Have users download it from internal documentation
   - Deploy via Group Policy / MDM

3. **Set environment variables** for API keys (recommended via corporate secret management)

### Configuration Locations

After installation, configuration files are stored in:

- **Windows**: `%APPDATA%\ai-agent-builder\`
- **macOS**: `~/Library/Application Support/ai-agent-builder/`
- **Linux**: `~/.config/ai-agent-builder/`

Users can place `corporate_config.json` in these directories.

### First-Time Setup

1. Launch AI Agent Builder
2. Configure corporate LLM endpoint in settings
3. Enter API key (or use environment variable)
4. Test connection
5. Start building workflows

## Using Corporate LLM Component

In the visual builder, users will find the "Corporate LLM" component:

```
Corporate LLM Component:
├─ LLM Endpoint URL: https://llm.internal.company.com/v1/chat/completions
├─ API Key: [configured via env var]
├─ Model Name: gpt-4-corporate
├─ Temperature: 0.7
├─ Max Tokens: 2048
└─ Timeout: 60s
```

This component replaces all blocked third-party LLM providers (OpenAI, Anthropic, etc.).

## Removed Dependencies

The following third-party cloud LLM integrations have been removed:

### LLM Providers
- OpenAI (`openai`, `langchain-openai`)
- Anthropic (`langchain-anthropic`)
- Google (Gemini, Vertex AI)
- Cohere
- HuggingFace Inference API
- Groq, Mistral, AWS Bedrock, Azure OpenAI
- All other cloud-based LLM providers

### Cloud Services
- LangSmith, LangFuse (telemetry)
- Cloud vector databases (Pinecone, Weaviate Cloud, etc.)
- External integrations (Composio, AssemblyAI, etc.)

### Retained Features

✅ **Still Available:**
- Local vector stores (FAISS, ChromaDB local)
- Local model support (llama.cpp, sentence-transformers)
- PostgreSQL, SQLite databases
- PDF, DOCX, CSV file processing
- Data transformation utilities
- API server capabilities
- Visual workflow builder
- All core orchestration features

## Troubleshooting

### Python Backend Won't Start

Check logs in:
- **Windows**: `%APPDATA%\ai-agent-builder\logs\`
- **macOS/Linux**: `~/.config/ai-agent-builder/logs/`

Common issues:
- Missing Python runtime → Reinstall application
- Port conflict → Change port in settings
- Database locked → Close other instances

### Corporate LLM Connection Fails

1. Verify endpoint URL is accessible from corporate network
2. Check proxy settings in `.env` or corporate config
3. Confirm API key is valid
4. Test endpoint manually with `curl`:
   ```bash
   curl -X POST https://llm.internal.company.com/v1/chat/completions \
     -H "Authorization: Bearer YOUR_API_KEY" \
     -H "Content-Type: application/json" \
     -d '{"model":"gpt-4-corporate","messages":[{"role":"user","content":"test"}]}'
   ```

### Build Errors

**Frontend build fails:**
- Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Check Node.js version: `node --version` (should be 18+)

**Python bundling fails:**
- Ensure `uv` is installed: `uv --version`
- Check Python version: `python --version` (should be 3.10-3.13)
- Try using corporate pyproject: `cp pyproject.corporate.toml pyproject.toml`

**Electron build fails:**
- Ensure all build steps completed successfully
- Check `python-runtime/` directory exists
- Verify `src/frontend/build/` exists

## Security Considerations

1. **API Keys**: Store in environment variables, not in config files
2. **Audit Logging**: Enable in corporate config for compliance
3. **Network Isolation**: Configure proxy settings for controlled internet access
4. **Updates**: Distribute updates through corporate software channels
5. **Data Privacy**: All data stays within corporate network

## Support

For corporate support:
- Internal documentation: `https://docs.your-company.com/ai-agent-builder`
- IT Support: `ai-support@company.com`
- GitHub Issues: (for open-source components only)

## License

This corporate edition maintains the MIT license of the original Langflow project.
See LICENSE file for details.
