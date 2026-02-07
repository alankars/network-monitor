import { contextBridge, ipcRenderer } from 'electron';

// IPC channels - inlined to avoid import issues
const IPC_CHANNELS = {
  GET_SNAPSHOT: 'network:getSnapshot',
  SUBSCRIBE: 'network:subscribe',
  UNSUBSCRIBE: 'network:unsubscribe',
  SET_REFRESH_RATE: 'network:setRefreshRate',
  GET_STATUS: 'network:getStatus',
  SNAPSHOT_UPDATE: 'network:snapshotUpdate',
  EXPORT_JSON: 'network:exportJSON',
} as const;

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
const networkAPI = {
  getSnapshot: () => {
    return ipcRenderer.invoke(IPC_CHANNELS.GET_SNAPSHOT);
  },

  subscribe: (callback: (snapshot: any) => void) => {
    ipcRenderer.removeAllListeners(IPC_CHANNELS.SNAPSHOT_UPDATE);
    ipcRenderer.on(IPC_CHANNELS.SNAPSHOT_UPDATE, (_event, snapshot) => {
      callback(snapshot);
    });
    ipcRenderer.send(IPC_CHANNELS.SUBSCRIBE);
  },

  unsubscribe: () => {
    ipcRenderer.send(IPC_CHANNELS.UNSUBSCRIBE);
    ipcRenderer.removeAllListeners(IPC_CHANNELS.SNAPSHOT_UPDATE);
  },

  setRefreshRate: (rateMs: number) => {
    ipcRenderer.send(IPC_CHANNELS.SET_REFRESH_RATE, rateMs);
  },

  getStatus: () => {
    return ipcRenderer.invoke(IPC_CHANNELS.GET_STATUS);
  },

  exportJSON: (data: any) => {
    return ipcRenderer.invoke(IPC_CHANNELS.EXPORT_JSON, data);
  },
};

contextBridge.exposeInMainWorld('networkAPI', networkAPI);

// Debug log to verify preload script loaded
console.log('Preload script loaded! networkAPI exposed:', Object.keys(networkAPI));
