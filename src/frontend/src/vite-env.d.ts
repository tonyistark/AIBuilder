/// <reference types="vite/client" />
/// <reference types="vite-plugin-svgr/client" />

declare module "*.svg" {
  const content: string;
  export default content;
}

// Electron injected globals
interface Window {
  LANGFLOW_BACKEND_URL?: string;
  electronAPI?: {
    getAppVersion: () => Promise<string>;
    getUserDataPath: () => Promise<string>;
    getBackendUrl: () => Promise<string>;
  };
  corporateConfig?: {
    appName: string;
    isElectron: boolean;
    isCorporateEdition: boolean;
  };
}
