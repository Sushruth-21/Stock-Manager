const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('vegBudgetStorage', {
  isDesktop: true,
  getStorageInfo: () => ipcRenderer.invoke('storage:getInfo'),
  loadStore: () => ipcRenderer.invoke('storage:load'),
  saveStore: (payload) => ipcRenderer.invoke('storage:save', payload),
  chooseSaveFolder: () => ipcRenderer.invoke('storage:chooseFolder'),
  resetSaveFolder: () => ipcRenderer.invoke('storage:resetFolder'),
  openSaveFolder: () => ipcRenderer.invoke('storage:openFolder')
});

