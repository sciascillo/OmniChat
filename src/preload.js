const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('omnichat', {
  setCloseToTray: (value) => ipcRenderer.send('omnichat:set-close-to-tray', value),
  minimizeToTray: () => ipcRenderer.send('omnichat:minimize-to-tray'),
  setUnread: (value) => ipcRenderer.send('omnichat:set-unread', value),
  clearPartition: (partition) => ipcRenderer.invoke('omnichat:clear-partition', partition),
  checkUpdates: () => ipcRenderer.invoke('omnichat:check-updates'),
  appVersion: () => ipcRenderer.invoke('omnichat:app-version'),
  onUpdateStatus: (callback) => {
    ipcRenderer.on('omnichat:update-status', (_event, payload) => callback(payload));
  }
});
