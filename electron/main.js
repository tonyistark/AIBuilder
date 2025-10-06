/**
 * AI Agent Builder - Electron Main Process
 *
 * This is the main process file for the Electron application.
 * It manages the Python backend server and the application window.
 */

const { app, BrowserWindow, Menu, dialog, ipcMain, protocol } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs');
const net = require('net');
const http = require('http');
const url = require('url');

// Keep a global reference of the window object
let mainWindow;
let pythonProcess;
let serverPort = 7861;  // Match the frontend build configuration
let staticServer;
let staticServerPort = 3003;
let healthCheckInterval;

// Determine if we're in development or production
const isDev = process.env.NODE_ENV === 'development';

// Path to Python backend
function getPythonPath() {
  if (isDev) {
    return process.env.PYTHON_PATH || '/opt/homebrew/bin/python3.11';
  }

  // In production, try bundled Python first, then fall back to system Python
  const bundledPython = path.join(process.resourcesPath, 'python', 'python');
  if (fs.existsSync(bundledPython)) {
    return bundledPython;
  }

  // Fall back to system Python (try common locations)
  // Note: Packaged apps may not have access to Homebrew paths due to sandboxing
  const systemPaths = [
    '/opt/homebrew/Cellar/python@3.11/3.11.13_1/Frameworks/Python.framework/Versions/3.11/bin/python3.11',  // Actual Python binary
    '/opt/homebrew/bin/python3.11',
    '/opt/homebrew/bin/python3',
    '/usr/local/bin/python3.11',
    '/usr/local/bin/python3',
    '/usr/bin/python3',
    'python3.11',
    'python3'
  ];

  for (const pythonPath of systemPaths) {
    try {
      // Check if this Python exists and is executable
      if (fs.existsSync(pythonPath)) {
        // Resolve symlinks to get the actual binary
        const realPath = fs.realpathSync(pythonPath);
        console.log(`Found Python at: ${realPath}`);
        return realPath;
      }
    } catch (e) {
      // Continue to next path
      console.log(`Python not found at: ${pythonPath}`);
    }
  }

  // Last resort - just try 'python3'
  return 'python3';
}

const PYTHON_PATH = getPythonPath();

// Backend path is different in packaged vs development
const BACKEND_PATH = app.isPackaged 
  ? path.join(process.resourcesPath, 'backend')
  : path.join(__dirname, '..', 'src', 'backend');

/**
 * Find an available port
 */
function findAvailablePort(startPort) {
  return new Promise((resolve, reject) => {
    const server = net.createServer();

    server.listen(startPort, () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });

    server.on('error', () => {
      resolve(findAvailablePort(startPort + 1));
    });
  });
}

/**
 * Start a static file server for the frontend
 */
async function startStaticServer() {
  // In packaged app, frontend is in resources/frontend
  // In development, it's in ../src/frontend/build
  let frontendPath;
  if (app.isPackaged) {
    frontendPath = path.join(process.resourcesPath, 'frontend');
  } else {
    frontendPath = path.join(__dirname, '..', 'src', 'frontend', 'build');
  }
  
  console.log(`Frontend path: ${frontendPath}`);
  
  // Find an available port starting from 3004
  staticServerPort = await findAvailablePort(3004);
  console.log(`Static server will use port: ${staticServerPort}`);
  
  staticServer = http.createServer((req, res) => {
    let filePath = path.join(frontendPath, req.url === '/' ? 'index.html' : req.url);
    
    // Security: prevent directory traversal
    if (!filePath.startsWith(frontendPath)) {
      res.statusCode = 403;
      res.end('Forbidden');
      return;
    }
    
    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.statusCode = 404;
        res.end('Not Found');
        return;
      }
      
      // Set content type
      const ext = path.extname(filePath).toLowerCase();
      const contentTypes = {
        '.html': 'text/html',
        '.js': 'application/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.svg': 'image/svg+xml',
        '.ico': 'image/x-icon'
      };
      
      res.setHeader('Content-Type', contentTypes[ext] || 'application/octet-stream');
      // Add CORS headers to allow cross-origin requests (not needed but for safety)
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.end(data);
    });
  });
  
  return new Promise((resolve, reject) => {
    staticServer.listen(staticServerPort, '127.0.0.1', () => {
      console.log(`Static server running on http://127.0.0.1:${staticServerPort}`);
      resolve();
    });
    
    staticServer.on('error', (err) => {
      console.error('Static server error:', err);
      reject(err);
    });
  });
}

/**
 * Start the Python backend server
 */
async function startPythonBackend() {
  serverPort = await findAvailablePort(7860);

  console.log(`Starting Python backend on port ${serverPort}...`);

  const env = {
    ...process.env,
    LANGFLOW_HOST: '127.0.0.1',
    LANGFLOW_PORT: serverPort.toString(),
    LANGFLOW_AUTO_LOGIN: 'true',
    LANGFLOW_DATABASE_URL: `sqlite:///${path.join(app.getPath('userData'), 'ai_agent_builder.db')}`,
    // Python memory management
    PYTHONUNBUFFERED: '1',
    // Limit worker processes to prevent memory issues
    LANGFLOW_WORKERS: '1',
    // Enable garbage collection
    PYTHONMALLOC: 'malloc',
    // CORS configuration - allow all origins for Electron (it's a local app)
    LANGFLOW_CORS_ORIGINS: '*',
    LANGFLOW_CORS_ALLOW_CREDENTIALS: 'true',
  };

  // Load corporate config if it exists
  const configPath = path.join(app.getPath('userData'), 'corporate_config.json');
  if (fs.existsSync(configPath)) {
    env.CORPORATE_CONFIG_PATH = configPath;
  }

  // For production, we need to set PATH to include Homebrew so Python can find modules
  const productionEnv = {
    ...env,
    PATH: '/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin:' + (env.PATH || ''),
  };

  const pythonArgs = [
    '-m',
    'langflow',
    'run',
    '--host', '127.0.0.1',
    '--port', serverPort.toString(),
    '--backend-only'
  ];

  pythonProcess = spawn(PYTHON_PATH, pythonArgs, {
    env: productionEnv,
    cwd: BACKEND_PATH,
    shell: false,  // Try without shell
  });

  pythonProcess.stdout.on('data', (data) => {
    console.log(`Backend: ${data.toString()}`);
  });

  pythonProcess.stderr.on('data', (data) => {
    console.error(`Backend Error: ${data.toString()}`);
  });

  pythonProcess.on('close', (code) => {
    console.log(`Python backend exited with code ${code}`);
    if (!app.isQuitting) {
      // Try to restart the backend once before giving up
      console.log('Attempting to restart Python backend...');
      setTimeout(async () => {
        try {
          await startPythonBackend();
          // Reload the frontend to reconnect
          if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.reload();
          }
        } catch (restartError) {
          console.error('Failed to restart backend:', restartError);
          dialog.showErrorBox(
            'Backend Error',
            'The AI Agent Builder backend has stopped unexpectedly and could not be restarted. The application will now close.'
          );
          app.quit();
        }
      }, 2000);
    }
  });

  // Wait for the server to be ready
  await waitForServer(serverPort);
  
  // Start monitoring backend health
  startHealthMonitor();
}

/**
 * Wait for the backend server to be ready
 */
function waitForServer(port, maxAttempts = 30) {
  return new Promise((resolve, reject) => {
    let attempts = 0;

    const checkServer = () => {
      attempts++;

      const client = net.createConnection({ port, host: '127.0.0.1' }, () => {
        client.end();
        console.log('Backend server is ready!');
        resolve();
      });

      client.on('error', () => {
        if (attempts >= maxAttempts) {
          reject(new Error('Backend server failed to start'));
        } else {
          setTimeout(checkServer, 1000);
        }
      });
    };

    setTimeout(checkServer, 1000);
  });
}

/**
 * Create the main application window
 */
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    title: 'AI Agent Builder',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
  });

  // Load the app
  // In dev mode, use Vite dev server; in production, use static server
  if (isDev) {
    mainWindow.loadURL('http://localhost:3003');  // Vite dev server
  } else {
    // Use the static server URL
    mainWindow.loadURL(`http://127.0.0.1:${staticServerPort}`);
  }

  // Inject backend URL into the page as early as possible
  mainWindow.webContents.on('dom-ready', () => {
    console.log('DOM ready, injecting backend URL...');
    mainWindow.webContents.executeJavaScript(`
      window.LANGFLOW_BACKEND_URL = 'http://127.0.0.1:${serverPort}';
      console.log('Backend URL injected:', window.LANGFLOW_BACKEND_URL);
    `).catch(err => {
      console.error('Failed to inject backend URL:', err);
    });
  });

  // Open DevTools in development (and temporarily in production for debugging)
  mainWindow.webContents.openDevTools();

  // Create application menu
  createMenu();

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Handle external links
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    require('electron').shell.openExternal(url);
    return { action: 'deny' };
  });
}

/**
 * Create application menu
 */
function createMenu() {
  const template = [
    {
      label: 'File',
      submenu: [
        {
          label: 'Settings',
          click: () => {
            // TODO: Open settings dialog
          }
        },
        { type: 'separator' },
        {
          label: 'Exit',
          click: () => {
            app.quit();
          }
        }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'Documentation',
          click: async () => {
            const { shell } = require('electron');
            await shell.openExternal('https://docs.your-company.com/ai-agent-builder');
          }
        },
        {
          label: 'About',
          click: () => {
            dialog.showMessageBox({
              type: 'info',
              title: 'About AI Agent Builder',
              message: 'AI Agent Builder',
              detail: `Version: ${app.getVersion()}\nCorporate Edition\n\n© ${new Date().getFullYear()} Your Organization`
            });
          }
        }
      ]
    }
  ];

  // Add developer menu in dev mode
  if (isDev) {
    template.push({
      label: 'Developer',
      submenu: [
        { role: 'toggleDevTools' },
      ]
    });
  }

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

/**
 * Monitor backend health
 */
function startHealthMonitor() {
  // Check backend health every 30 seconds
  healthCheckInterval = setInterval(async () => {
    try {
      const response = await fetch(`http://127.0.0.1:${serverPort}/health`);
      if (!response.ok) {
        console.warn('Backend health check failed:', response.status);
      }
    } catch (error) {
      console.error('Backend health check error:', error.message);
      // Don't auto-restart here, let the process close handler deal with it
    }
  }, 30000);
}

/**
 * Stop the Python backend
 */
function stopPythonBackend() {
  if (healthCheckInterval) {
    clearInterval(healthCheckInterval);
    healthCheckInterval = null;
  }
  
  if (pythonProcess) {
    console.log('Stopping Python backend...');
    pythonProcess.kill();
    pythonProcess = null;
  }
}

// App lifecycle events

// Single instance lock - prevent multiple instances
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  // Another instance is already running, quit this one
  console.log('Another instance is already running. Exiting...');
  app.quit();
} else {
  // This is the first instance
  app.on('second-instance', (event, commandLine, workingDirectory) => {
    // Someone tried to run a second instance, focus our window instead
    console.log('Second instance detected, focusing existing window...');
    if (mainWindow) {
      if (mainWindow.isMinimized()) {
        mainWindow.restore();
      }
      mainWindow.focus();
    }
  });

  app.on('ready', async () => {
    try {
      // Clean up any existing static server
      if (staticServer) {
        staticServer.close();
        staticServer = null;
      }
      
      // Start the static server first (only in production)
      if (!isDev) {
        await startStaticServer();
      }
      
      // Now we know the static server port, start the Python backend
      await startPythonBackend();
      createWindow();
    } catch (error) {
      console.error('Failed to start application:', error);
      dialog.showErrorBox(
        'Startup Error',
        `Failed to start AI Agent Builder:\n${error.message}`
      );
      app.quit();
    }
  });
}

app.on('window-all-closed', () => {
  // On macOS, keep the app running until explicitly quit
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

app.on('before-quit', () => {
  app.isQuitting = true;
  stopPythonBackend();
  if (staticServer) {
    staticServer.close();
  }
});

app.on('will-quit', () => {
  stopPythonBackend();
  if (staticServer) {
    staticServer.close();
  }
});

// IPC handlers
ipcMain.handle('get-app-version', () => {
  return app.getVersion();
});

ipcMain.handle('get-user-data-path', () => {
  return app.getPath('userData');
});

ipcMain.handle('get-backend-url', () => {
  return `http://127.0.0.1:${serverPort}`;
});
