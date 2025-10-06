# AI Agent Builder - Corporate Edition

![AI Agent Builder](./docs/static/img/langflow-logo-color-black-solid.svg)

> **Corporate-ready AI workflow builder** with no external cloud dependencies

## What is AI Agent Builder?

AI Agent Builder is a corporate-hardened version of Langflow designed for enterprise environments where:
- ✅ External cloud LLM services are blocked by firewall
- ✅ Data must remain within corporate network
- ✅ Approved internal LLM endpoints must be used
- ✅ Desktop deployment is required for offline use

## Key Differences from Langflow

| Feature | Langflow | AI Agent Builder |
|---------|----------|------------------|
| **LLM Providers** | 15+ cloud services | Corporate endpoint only |
| **Vector Stores** | 10+ including cloud | Local only (FAISS, ChromaDB) |
| **Telemetry** | LangSmith, LangFuse | Local metrics only |
| **Deployment** | Web/Docker/Cloud | Desktop app (Electron) |
| **Dependencies** | 136 packages | 58 packages |
| **Data Storage** | Local + Cloud options | Local only |

## Quick Start

### Option 1: Automated Setup

```bash
./setup-corporate.sh
```

Follow the prompts to:
1. Check prerequisites
2. Configure corporate LLM endpoint
3. Choose to test or build

### Option 2: Manual Setup

```bash
# 1. Copy configuration templates
cp corporate_config.example.json corporate_config.json
cp .env.corporate.example .env

# 2. Edit with your corporate settings
nano corporate_config.json  # Add your LLM endpoint
nano .env                   # Add API keys

# 3. Build the app
./build-scripts/build-electron.sh
```

## Configuration

### Corporate LLM Endpoint

Edit `corporate_config.json`:

```json
{
  "corporate_settings": {
    "llm_endpoints": [
      {
        "name": "Corporate LLM",
        "url": "https://llm.internal.company.com/v1/chat/completions",
        "api_key_env_var": "CORPORATE_LLM_API_KEY",
        "models": ["gpt-4-corporate", "gpt-3.5-corporate"],
        "default_model": "gpt-4-corporate"
      }
    ],
    "proxy_settings": {
      "http_proxy": "http://proxy.company.com:8080",
      "https_proxy": "https://proxy.company.com:8443"
    }
  }
}
```

### Environment Variables

Edit `.env`:

```bash
CORPORATE_LLM_API_KEY=your-api-key-here
CORPORATE_LLM_ENDPOINT=https://llm.internal.company.com/v1/chat/completions
HTTP_PROXY=http://proxy.company.com:8080
HTTPS_PROXY=https://proxy.company.com:8443
```

## Building

### Development Mode

```bash
cd electron
npm run dev
```

### Production Build

```bash
# All platforms
./build-scripts/build-electron.sh

# Specific platform
cd electron
npm run build:win    # Windows
npm run build:mac    # macOS
npm run build:linux  # Linux
```

Installers will be in `electron/dist/`:
- Windows: `AI Agent Builder Setup 1.0.0.exe`
- macOS: `AI Agent Builder-1.0.0.dmg`
- Linux: `AI Agent Builder-1.0.0.AppImage`

## Using the Corporate LLM Component

1. **Open AI Agent Builder**
2. **Create a new flow**
3. **Add "Corporate LLM" component** from the Models section
4. **Configure the component:**
   - Endpoint URL: Your corporate LLM endpoint
   - API Key: From environment variable or manual entry
   - Model Name: e.g., "gpt-4-corporate"
   - Temperature, Max Tokens, etc.

5. **Connect to your workflow** and test

Example workflow:
```
[Chat Input] → [Corporate LLM] → [Chat Output]
```

## Features

### ✅ Retained from Langflow
- Visual workflow builder
- Python code execution
- Data processing (PDF, DOCX, CSV, etc.)
- Local vector stores (FAISS, ChromaDB)
- Local models (llama.cpp, sentence-transformers)
- Database support (SQLite, PostgreSQL)
- API server
- Multi-agent orchestration
- Memory management
- Data transformation utilities

### ❌ Removed for Security
- OpenAI, Anthropic, Google, Cohere integrations
- Cloud vector databases (Pinecone, Weaviate Cloud, etc.)
- External telemetry (LangSmith, LangFuse, etc.)
- Cloud services (AssemblyAI, ElevenLabs, etc.)
- Third-party integrations (Composio, etc.)

### ➕ Added for Enterprise
- Corporate LLM endpoint component
- Configuration management service
- Proxy support
- Audit logging
- Electron desktop packaging
- Bundled Python runtime

## System Requirements

### Development
- Node.js 18+
- Python 3.10-3.13
- uv package manager
- 8GB RAM (16GB recommended)

### Runtime (End Users)
- Windows 10+, macOS 10.15+, or Linux
- 4GB RAM minimum
- 500MB disk space
- Corporate network access to LLM endpoint

## Security

- ✅ No data sent to external cloud services
- ✅ All data stored locally (SQLite database)
- ✅ Corporate proxy support
- ✅ API key management via environment variables
- ✅ Audit logging capability
- ✅ Session timeout configuration
- ✅ File type restrictions

## Documentation

- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Complete deployment guide
- **[CORPORATE_MIGRATION_SUMMARY.md](./CORPORATE_MIGRATION_SUMMARY.md)** - Technical migration details
- **[corporate_config.example.json](./corporate_config.example.json)** - Configuration template
- **[.env.corporate.example](./.env.corporate.example)** - Environment variables

## Architecture

```
┌─────────────────────────────────────────┐
│        Electron Desktop App             │
├─────────────────────────────────────────┤
│  React Frontend (Visual Builder)        │
├─────────────────────────────────────────┤
│  FastAPI Backend (Python)               │
│  ├─ Corporate LLM Component             │
│  ├─ Local Vector Stores                 │
│  ├─ Workflow Engine                     │
│  └─ SQLite Database                     │
├─────────────────────────────────────────┤
│  Bundled Python Runtime                 │
└─────────────────────────────────────────┘
           ↓ HTTPS (Corporate Network)
┌─────────────────────────────────────────┐
│  Corporate LLM Endpoint                 │
│  https://llm.internal.company.com       │
└─────────────────────────────────────────┘
```

## Troubleshooting

### Build Issues

**Frontend build fails:**
```bash
cd src/frontend
rm -rf node_modules package-lock.json
npm install
npm run build
```

**Python bundling fails:**
```bash
# Make sure uv is installed
curl -LsSf https://astral.sh/uv/install.sh | sh

# Retry bundling
./build-scripts/bundle-python.sh
```

### Runtime Issues

**Backend won't start:**
- Check logs in app data directory
- Verify Python runtime is bundled
- Try running in dev mode: `cd electron && npm run dev`

**Can't connect to corporate LLM:**
- Verify endpoint URL is accessible
- Check proxy settings
- Test with curl:
  ```bash
  curl -X POST https://llm.internal.company.com/v1/chat/completions \
    -H "Authorization: Bearer YOUR_API_KEY" \
    -H "Content-Type: application/json" \
    -d '{"model":"gpt-4-corporate","messages":[{"role":"user","content":"test"}]}'
  ```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for more troubleshooting.

## Support

- **Internal Documentation:** https://docs.your-company.com/ai-agent-builder
- **IT Support:** ai-support@company.com
- **GitHub Issues:** (For open-source components only)

## Contributing

This is a corporate fork of Langflow. For changes:
1. Follow your organization's software development process
2. Test thoroughly in development environment
3. Submit through internal code review
4. Update documentation

## License

MIT License (inherited from Langflow)

See [LICENSE](./LICENSE) for details.

## Credits

Built on [Langflow](https://github.com/langflow-ai/langflow) by Langflow AI.

Modified for corporate deployment with security and compliance requirements.

---

**Version:** 1.0.0
**Last Updated:** 2025-10-05
**Maintained By:** Your Organization IT Team
