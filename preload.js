const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('taskAPI', {
  read:      ()      => ipcRenderer.invoke('tasks:read'),
  write:     (tasks) => ipcRenderer.invoke('tasks:write', tasks),
  togglePin: ()      => ipcRenderer.invoke('window:toggle-pin'),
  dockRight: ()      => ipcRenderer.invoke('window:dock-right'),
  close:     ()      => ipcRenderer.send('window:close'),
  minimize:  ()      => ipcRenderer.send('window:minimize'),
})
