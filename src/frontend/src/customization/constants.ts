//Langflow Desktop Base URL
// Function to get base URL - checks for Electron injected URL or uses electronAPI
function getBaseURLSync(): string {
  if (typeof window === 'undefined') return "";
  
  // Check if already injected
  // @ts-ignore - LANGFLOW_BACKEND_URL is injected by Electron main process
  if (window.LANGFLOW_BACKEND_URL) {
    // @ts-ignore
    return window.LANGFLOW_BACKEND_URL;
  }
  
  // Try to get from electronAPI synchronously (will be set later)
  // @ts-ignore
  if (window.electronAPI?.getBackendUrl) {
    // @ts-ignore
    window.electronAPI.getBackendUrl().then((url: string) => {
      // @ts-ignore
      window.LANGFLOW_BACKEND_URL = url;
      console.log('Base URL updated to:', url);
    });
  }
  
  return "";
}

export const baseURL = getBaseURLSync();

export const customDefaultShotrcuts = [
  {
    display_name: "Controls",
    name: "Advanced Settings",
    shortcut: "mod+shift+a",
  },
  {
    display_name: "Search Components on Sidebar",
    name: "Search Components Sidebar",
    shortcut: "/",
  },
  {
    display_name: "Minimize",
    name: "Minimize",
    shortcut: "mod+.",
  },
  {
    display_name: "Code",
    name: "Code",
    shortcut: "space",
  },
  {
    display_name: "Copy",
    name: "Copy",
    shortcut: "mod+c",
  },
  {
    display_name: "Duplicate",
    name: "Duplicate",
    shortcut: "mod+d",
  },
  {
    display_name: "Component Share",
    name: "Component Share",
    shortcut: "mod+shift+s",
  },
  {
    display_name: "Docs",
    name: "Docs",
    shortcut: "mod+shift+d",
  },
  {
    display_name: "Changes Save",
    name: "Changes Save",
    shortcut: "mod+s",
  },
  {
    display_name: "Save Component",
    name: "Save Component",
    shortcut: "mod+alt+s",
  },
  {
    display_name: "Delete",
    name: "Delete",
    shortcut: "backspace",
  },
  {
    display_name: "Open Playground",
    name: "Open Playground",
    shortcut: "mod+k",
  },
  {
    display_name: "Undo",
    name: "Undo",
    shortcut: "mod+z",
  },
  {
    display_name: "Redo",
    name: "Redo",
    shortcut: "mod+y",
  },
  {
    display_name: "Redo (alternative)",
    name: "Redo Alt",
    shortcut: "mod+shift+z",
  },
  {
    display_name: "Group",
    name: "Group",
    shortcut: "mod+g",
  },
  {
    display_name: "Cut",
    name: "Cut",
    shortcut: "mod+x",
  },
  {
    display_name: "Paste",
    name: "Paste",
    shortcut: "mod+v",
  },
  {
    display_name: "API",
    name: "API",
    shortcut: "r",
  },
  {
    display_name: "Download",
    name: "Download",
    shortcut: "mod+j",
  },
  {
    display_name: "Update",
    name: "Update",
    shortcut: "mod+u",
  },
  {
    display_name: "Freeze",
    name: "Freeze Path",
    shortcut: "mod+shift+f",
  },
  {
    display_name: "Flow Share",
    name: "Flow Share",
    shortcut: "mod+shift+b",
  },
  {
    display_name: "Play",
    name: "Play",
    shortcut: "p",
  },
  {
    display_name: "Output Inspection",
    name: "Output Inspection",
    shortcut: "o",
  },
  {
    display_name: "Tool Mode",
    name: "Tool Mode",
    shortcut: "mod+shift+m",
  },
  {
    display_name: "Toggle Sidebar",
    name: "Toggle Sidebar",
    shortcut: "mod+b",
  },
];
