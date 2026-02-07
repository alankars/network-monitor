import { app, BrowserWindow, ipcMain, dialog, protocol, net } from 'electron';
import * as path from 'path';
import * as fs from 'fs/promises';
import { NetworkSnapshot, IPC_CHANNELS } from '../types/network';
import { collectNetworkSnapshot, getMockSnapshot } from './collectors/aggregator';
import * as url from 'url';

let mainWindow: BrowserWindow | null = null;
let collectionInterval: NodeJS.Timeout | null = null;
let refreshRate = 2000; // 2 seconds default

function createWindow() {
  // Determine if running in development or packaged production
  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  
  // Preload path: in dev, next to main.js; in production, use app.getAppPath()
  let preloadPath: string;
  if (isDev) {
    preloadPath = path.join(__dirname, 'preload.js');
  } else {
    preloadPath = path.join(app.getAppPath(), 'dist', 'main', 'main', 'preload.js');
  }
  
  console.log('isDev:', isDev);
  console.log('app.isPackaged:', app.isPackaged);
  console.log('__dirname:', __dirname);
  console.log('app.getAppPath():', app.getAppPath());
  console.log('Preload path:', preloadPath);
  console.log('Preload exists:', require('fs').existsSync(preloadPath));
  
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // Load the app
  if (isDev) {
    mainWindow.loadURL('http://localhost:3000');
    mainWindow.webContents.openDevTools();
  } else {
    // In packaged production app, use custom protocol
    const rendererPath = path.join(app.getAppPath(), 'dist', 'renderer', 'index.html');
    console.log('Loading renderer from:', rendererPath);
    console.log('Renderer exists:', require('fs').existsSync(rendererPath));
    
    // Use file URL to properly resolve assets
    const fileUrl = url.pathToFileURL(rendererPath).toString();
    console.log('Loading URL:', fileUrl);
    mainWindow.loadURL(fileUrl);
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
    stopCollection();
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Collection management
function startCollection() {
  if (collectionInterval) {
    clearInterval(collectionInterval);
  }

  // Immediate first collection
  collectAndSend();

  // Then poll at interval
  collectionInterval = setInterval(() => {
    collectAndSend();
  }, refreshRate);
}

function stopCollection() {
  if (collectionInterval) {
    clearInterval(collectionInterval);
    collectionInterval = null;
  }
}

async function collectAndSend() {
  try {
    const snapshot = await collectNetworkSnapshot();
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send(IPC_CHANNELS.SNAPSHOT_UPDATE, snapshot);
    }
  } catch (error) {
    console.error('Error collecting and sending snapshot:', error);
  }
}

// IPC Handlers
ipcMain.handle(IPC_CHANNELS.GET_SNAPSHOT, async () => {
  try {
    return await collectNetworkSnapshot();
  } catch (error) {
    console.error('Error getting snapshot:', error);
    // Return mock data if collection fails
    return getMockSnapshot();
  }
});

ipcMain.on(IPC_CHANNELS.SUBSCRIBE, () => {
  startCollection();
});

ipcMain.on(IPC_CHANNELS.UNSUBSCRIBE, () => {
  stopCollection();
});

ipcMain.on(IPC_CHANNELS.SET_REFRESH_RATE, (_event, rateMs: number) => {
  if (rateMs >= 1000 && rateMs <= 10000) {
    refreshRate = rateMs;
    // Restart collection with new rate
    if (collectionInterval) {
      startCollection();
    }
  }
});

ipcMain.handle(IPC_CHANNELS.GET_STATUS, async () => {
  const snapshot = await collectNetworkSnapshot();
  return snapshot.status;
});

ipcMain.handle(IPC_CHANNELS.EXPORT_JSON, async (_event, data: NetworkSnapshot) => {
  try {
    const { filePath } = await dialog.showSaveDialog({
      title: 'Export Network Snapshot',
      defaultPath: `network-snapshot-${new Date().toISOString().replace(/:/g, '-')}.json`,
      filters: [{ name: 'JSON', extensions: ['json'] }],
    });

    if (filePath) {
      await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf-8');
    }
  } catch (error) {
    console.error('Error exporting JSON:', error);
    throw error;
  }
});
