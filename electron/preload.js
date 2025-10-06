/**
 * AI Agent Builder - Electron Preload Script
 *
 * This script runs in the renderer process before the web page loads.
 * It exposes a limited API to the renderer for secure communication.
 */

const { contextBridge, ipcRenderer } = require('electron');

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld(
  'electronAPI',
  {
    getAppVersion: () => ipcRenderer.invoke('get-app-version'),
    getUserDataPath: () => ipcRenderer.invoke('get-user-data-path'),
    getBackendUrl: () => ipcRenderer.invoke('get-backend-url'),
  }
);

// Add corporate branding
contextBridge.exposeInMainWorld(
  'corporateConfig',
  {
    appName: 'AI Agent Builder',
    isElectron: true,
    isCorporateEdition: true,
  }
);
