# AI Agent Builder - Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Setup (5 minutes)

```bash
# Clone or navigate to the project
cd /Users/tonyechols/Documents/langflow-main

# Run the setup script
./setup-corporate.sh
```

**What this does:**
- ✅ Checks prerequisites (Node.js, Python, uv)
- ✅ Creates configuration files
- ✅ Prompts you to configure corporate LLM endpoint
- ✅ Offers to test or build

---

### Step 2: Configure (2 minutes)

Edit `corporate_config.json`:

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

Edit `.env`:

```bash
CORPORATE_LLM_API_KEY=your-api-key-here
```

---

### Step 3: Run or Build

#### Option A: Test in Development Mode

```bash
cd electron
npm run dev
```

Opens the app in development mode with live reload.

#### Option B: Build for Distribution

```bash
./build-scripts/build-electron.sh
```

Builds installer for your platform in `electron/dist/`.

---

## 📋 Prerequisites Checklist

Before you start, make sure you have:

- [ ] **Node.js 18+** → [Download](https://nodejs.org/)
- [ ] **Python 3.10-3.13** → [Download](https://python.org/)
- [ ] **uv package manager** → Auto-installed by setup script
- [ ] **Corporate LLM endpoint URL**
- [ ] **API key for corporate LLM**
- [ ] **Proxy settings** (if required)

---

## 🎯 First Workflow in 60 Seconds

Once the app is running:

1. **Open AI Agent Builder**
   - Development: Automatically opens
   - Production: Launch from installed app

2. **Create a new flow**
   - Click "New Flow"
   - Choose "Blank Flow"

3. **Add components**
   - Drag "Chat Input" to canvas
   - Drag "Corporate LLM" to canvas
   - Drag "Chat Output" to canvas

4. **Connect them**
   - Connect Chat Input → Corporate LLM (input)
   - Connect Corporate LLM → Chat Output (text)

5. **Configure Corporate LLM**
   - Click the component
   - Verify endpoint URL
   - Set model name
   - Adjust temperature if needed

6. **Test it**
   - Click "Playground"
   - Type a message
   - See the response from your corporate LLM

---

## 🏗️ Architecture at a Glance

```
┌─────────────────────────────────┐
│   Your Computer                 │
│  ┌───────────────────────────┐  │
│  │  Electron App             │  │
│  │  ┌─────────────────────┐  │  │
│  │  │  React Frontend     │  │  │
│  │  │  (Visual Builder)   │  │  │
│  │  └─────────────────────┘  │  │
│  │  ┌─────────────────────┐  │  │
│  │  │  Python Backend     │  │  │
│  │  │  - Workflow Engine  │  │  │
│  │  │  - Corporate LLM    │  │  │
│  │  │  - Local Storage    │  │  │
│  │  └─────────────────────┘  │  │
│  └───────────────────────────┘  │
└────────────┬────────────────────┘
             │ HTTPS
             ↓
┌─────────────────────────────────┐
│   Corporate Network             │
│  ┌───────────────────────────┐  │
│  │  Internal LLM Endpoint    │  │
│  │  https://llm.company.com  │  │
│  └───────────────────────────┘  │
└─────────────────────────────────┘
```

---

## 📁 Project Structure

```
langflow-main/
│
├── 🚀 setup-corporate.sh          ← START HERE
├── 📖 README.CORPORATE.md         ← Read this
├── 📖 DEPLOYMENT.md               ← Full guide
│
├── ⚙️ corporate_config.json       ← Configure your endpoint
├── ⚙️ .env                        ← Add API keys
│
├── build-scripts/
│   ├── bundle-python.sh           ← Bundles Python
│   └── build-electron.sh          ← Builds app
│
├── electron/
│   ├── main.js                    ← Electron main
│   ├── package.json               ← Build config
│   └── dist/                      ← Built installers
│
└── src/
    ├── frontend/                  ← React UI
    ├── backend/                   ← Python API
    └── lfx/                       ← Core components
```

---

## 🔧 Common Commands

### Development

```bash
# Setup
./setup-corporate.sh

# Start dev mode
cd electron && npm run dev

# Rebuild frontend
cd src/frontend && npm run build

# Rebuild Python
./build-scripts/bundle-python.sh
```

### Building

```bash
# Build all
./build-scripts/build-electron.sh

# Build Windows only
cd electron && npm run build:win

# Build macOS only
cd electron && npm run build:mac

# Build Linux only
cd electron && npm run build:linux
```

---

## 🐛 Quick Troubleshooting

### "Command not found: uv"

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
export PATH="$HOME/.cargo/bin:$PATH"
```

### "Python backend failed to start"

```bash
# Check Python version
python3 --version  # Should be 3.10-3.13

# Try manual start
cd src/backend
python3 -m langflow run
```

### "Cannot connect to corporate LLM"

```bash
# Test endpoint manually
curl -X POST https://llm.internal.company.com/v1/chat/completions \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"model":"gpt-4-corporate","messages":[{"role":"user","content":"hi"}]}'
```

### "Build fails"

```bash
# Clean and retry
rm -rf electron/node_modules
rm -rf src/frontend/node_modules
rm -rf python-runtime
./setup-corporate.sh
```

---

## 📚 What's Different from Langflow?

| Component | Langflow | AI Agent Builder |
|-----------|----------|------------------|
| **Deployment** | Web, Docker | Electron Desktop |
| **LLM Providers** | 15+ cloud services | Corporate only |
| **Dependencies** | 136 packages | 58 packages |
| **Data Storage** | Cloud + Local | Local only |
| **Vector DBs** | 10+ (inc. cloud) | 2 local only |
| **Telemetry** | External services | Local metrics |

### ✅ What's Retained

All core features:
- Visual workflow builder
- Python code execution
- File processing (PDF, DOCX, CSV)
- Database support
- API server
- Memory management
- Multi-agent orchestration

### ❌ What's Removed

All cloud dependencies:
- OpenAI, Anthropic, Google, etc.
- Cloud vector databases
- External telemetry services
- Third-party integrations

---

## 🎓 Learning Path

1. **Day 1: Setup & First Flow** (This guide)
   - Run setup script
   - Create simple workflow
   - Test with corporate LLM

2. **Day 2: Explore Components**
   - Chat components
   - Data processing
   - File handling
   - Memory components

3. **Day 3: Advanced Workflows**
   - Multi-agent flows
   - RAG (Retrieval Augmented Generation)
   - Data transformation
   - API integration

4. **Week 2: Deploy**
   - Build production app
   - Test installer
   - Deploy to team
   - Gather feedback

---

## 📞 Getting Help

### Documentation
- `README.CORPORATE.md` - Overview
- `DEPLOYMENT.md` - Full deployment guide
- `CORPORATE_MIGRATION_SUMMARY.md` - Technical details
- `FILES_CREATED.md` - What was created

### Support Channels
- **Internal Docs:** https://docs.your-company.com/ai-agent-builder
- **IT Support:** ai-support@company.com
- **GitHub Issues:** (For open-source components)

---

## ✅ Checklist for First Run

### Before Starting
- [ ] Node.js 18+ installed
- [ ] Python 3.10-3.13 installed
- [ ] Corporate LLM endpoint URL obtained
- [ ] API key acquired
- [ ] Proxy settings known (if applicable)

### Setup Phase
- [ ] Ran `./setup-corporate.sh`
- [ ] Edited `corporate_config.json`
- [ ] Added API key to `.env`
- [ ] Chose dev mode or build

### Testing Phase
- [ ] App launched successfully
- [ ] Created first flow
- [ ] Added Corporate LLM component
- [ ] Connected to corporate endpoint
- [ ] Received response from LLM

### Build Phase (Optional)
- [ ] Ran build script
- [ ] Installer created in `electron/dist/`
- [ ] Tested installer
- [ ] Verified standalone operation

---

## 🚦 Status Indicators

### ✅ Ready to Use
- Setup completed
- Config files created
- Dependencies installed
- App builds successfully

### ⚠️ Needs Configuration
- `corporate_config.json` has example values
- `.env` missing API key
- Endpoint URL not set

### ❌ Needs Attention
- Prerequisites not installed
- Build errors
- Corporate endpoint unreachable

---

## 🎉 Next Steps After First Run

1. **Explore the component library**
   - See all available components
   - Read component documentation
   - Try different combinations

2. **Build real workflows**
   - Document Q&A
   - Data processing
   - Report generation
   - API automation

3. **Deploy to your team**
   - Build production installer
   - Create user guide
   - Set up support channel
   - Gather feedback

4. **Customize**
   - Add company branding
   - Configure security policies
   - Set up audit logging
   - Add custom components

---

**You're all set! 🎊**

Run `./setup-corporate.sh` to begin.
