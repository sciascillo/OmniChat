const { app, BrowserWindow, Tray, Menu, ipcMain, session, shell, nativeImage } = require('electron');
const path = require('path');

let mainWindow = null;
let tray = null;
let closeToTray = true;
let totalUnread = 0;

const ALLOWED_ORIGINS = ['https://web.telegram.org', 'https://web.whatsapp.com'];

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1600,
    height: 950,
    minWidth: 980,
    minHeight: 620,
    backgroundColor: '#1a1c1e',
    title: 'OmniChat',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  mainWindow.on('close', (event) => {
    if (closeToTray && !app.isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createTray() {
  // Icona tray generata da SVG inline: nessuna risorsa binaria nel repository.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 64 64">
    <rect width="64" height="64" rx="14" fill="#1a1c1e"/>
    <path d="M24 14a13 13 0 1 0 7 23.7L40 40l-2.6-8.2A13 13 0 0 0 24 14z" fill="none" stroke="#2481cc" stroke-width="5" stroke-linejoin="round" transform="translate(-4,2)"/>
    <path d="M24 14a13 13 0 1 0 7 23.7L40 40l-2.6-8.2A13 13 0 0 0 24 14z" fill="none" stroke="#25d366" stroke-width="5" stroke-linejoin="round" transform="translate(18,8) scale(-1,1) translate(-64,0)"/>
  </svg>`;
  const icon = nativeImage.createFromDataURL(
    'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64')
  );
  tray = new Tray(icon.resize({ width: 16, height: 16 }));
  tray.setToolTip('OmniChat');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Apri OmniChat', click: () => showWindow() },
    { type: 'separator' },
    {
      label: 'Esci',
      click: () => {
        app.isQuitting = true;
        app.quit();
      }
    }
  ]));
  tray.on('click', () => showWindow());
}

function showWindow() {
  if (!mainWindow) {
    createWindow();
    return;
  }
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
}

// Link esterni dai pannelli: si aprono nel browser di sistema, mai dentro l'app.
app.on('web-contents-created', (_event, contents) => {
  if (contents.getType() === 'webview') {
    contents.setWindowOpenHandler(({ url }) => {
      if (/^https?:\/\//.test(url)) shell.openExternal(url);
      return { action: 'deny' };
    });
  }
});

// Notifiche desktop solo dai servizi ufficiali ospitati nei pannelli.
app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    const url = webContents.getURL();
    const allowed = permission === 'notifications' &&
      ALLOWED_ORIGINS.some((origin) => url.startsWith(origin));
    callback(allowed);
  });

  createWindow();
  createTray();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.on('omnichat:set-close-to-tray', (_event, value) => {
  closeToTray = Boolean(value);
});

ipcMain.on('omnichat:minimize-to-tray', () => {
  if (mainWindow) mainWindow.hide();
});

ipcMain.on('omnichat:set-unread', (_event, value) => {
  totalUnread = Math.max(0, Number(value) || 0);
  if (tray) {
    tray.setToolTip(totalUnread > 0 ? `OmniChat — ${totalUnread} non letti` : 'OmniChat');
  }
  if (mainWindow) {
    mainWindow.setTitle(totalUnread > 0 ? `OmniChat (${totalUnread})` : 'OmniChat');
    if (process.platform === 'win32') {
      mainWindow.flashFrame(totalUnread > 0 && !mainWindow.isFocused());
    }
  }
});

// Rimozione account: cancella cookie, cache e storage del suo profilo isolato.
ipcMain.handle('omnichat:clear-partition', async (_event, partition) => {
  if (typeof partition !== 'string' || !partition.startsWith('persist:omnichat-')) {
    return false;
  }
  const ses = session.fromPartition(partition);
  await ses.clearStorageData();
  await ses.clearCache();
  return true;
});
