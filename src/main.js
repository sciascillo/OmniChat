const { app, BrowserWindow, Tray, Menu, ipcMain, session, shell, nativeImage, dialog } = require('electron');
const { autoUpdater } = require('electron-updater');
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
  setupAutoUpdate();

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

/* ---------------- Auto-aggiornamento via GitHub Releases ----------------
   L'app installata controlla le release di sciascillo/OmniChat all'avvio,
   scarica in background la nuova versione e propone il riavvio per
   installarla. In sviluppo (non pacchettizzata) il controllo è disattivato. */

function sendUpdateStatus(status, detail) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('omnichat:update-status', { status, detail: detail || '' });
  }
}

function setupAutoUpdate() {
  if (!app.isPackaged) return;

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('checking-for-update', () => sendUpdateStatus('checking'));
  autoUpdater.on('update-available', (info) =>
    sendUpdateStatus('available', info && info.version ? info.version : ''));
  autoUpdater.on('update-not-available', () => sendUpdateStatus('current', app.getVersion()));
  autoUpdater.on('download-progress', (progress) =>
    sendUpdateStatus('downloading', String(Math.round(progress.percent || 0))));
  autoUpdater.on('error', (error) =>
    sendUpdateStatus('error', error && error.message ? error.message : 'Errore sconosciuto'));

  autoUpdater.on('update-downloaded', async (info) => {
    sendUpdateStatus('downloaded', info && info.version ? info.version : '');
    const version = info && info.version ? ' ' + info.version : '';
    const choice = await dialog.showMessageBox(mainWindow, {
      type: 'info',
      title: 'Aggiornamento OmniChat pronto',
      message: 'La nuova versione' + version + ' è stata scaricata.',
      detail: 'Riavvia OmniChat per installarla. Le sessioni dei tuoi account restano collegate.',
      buttons: ['Riavvia e aggiorna', 'Più tardi'],
      defaultId: 0,
      cancelId: 1
    });
    if (choice.response === 0) {
      app.isQuitting = true;
      autoUpdater.quitAndInstall();
    }
  });

  // Primo controllo poco dopo l'avvio, senza bloccare l'apertura.
  setTimeout(() => {
    autoUpdater.checkForUpdates().catch(() => {});
  }, 4000);
}

ipcMain.handle('omnichat:check-updates', async () => {
  if (!app.isPackaged) {
    return { status: 'dev', version: app.getVersion() };
  }
  try {
    const result = await autoUpdater.checkForUpdates();
    return {
      status: 'checked',
      version: app.getVersion(),
      latest: result && result.updateInfo ? result.updateInfo.version : ''
    };
  } catch (error) {
    return { status: 'error', version: app.getVersion(), detail: error.message };
  }
});

ipcMain.handle('omnichat:app-version', () => app.getVersion());
