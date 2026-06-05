const { app, BrowserWindow, ipcMain, screen } = require('electron')
const path = require('path')
const fs = require('fs')

const DATA_FILE = app.isPackaged
  ? path.join(app.getPath('userData'), 'tasks.json')
  : path.join(__dirname, 'tasks.json')

function readTasks() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, JSON.stringify({ tasks: [] }, null, 2), 'utf8')
      return []
    }
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'))
    // Reset timerRunning on load — elapsed time is unknown after restart
    const tasks = (data.tasks || []).map(t => ({ ...t, timerRunning: false }))
    return tasks
  } catch {
    return []
  }
}

function writeTasks(tasks) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ tasks }, null, 2), 'utf8')
  } catch (e) {
    console.error('Write failed:', e)
  }
}

function createWindow() {
  const win = new BrowserWindow({
    width: 300,
    height: 620,
    resizable: true,
    minWidth: 220,
    minHeight: 300,
    frame: false,
    transparent: false,
    backgroundColor: '#050508',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  const isDev = !app.isPackaged
  if (isDev) {
    win.loadURL('http://localhost:5175')
  } else {
    win.loadFile(path.join(__dirname, 'dist', 'index.html'))
  }

  ipcMain.handle('tasks:read', () => readTasks())
  ipcMain.handle('tasks:write', (_, tasks) => { writeTasks(tasks); return true })
  ipcMain.handle('window:toggle-pin', () => {
    const next = !win.isAlwaysOnTop()
    win.setAlwaysOnTop(next, 'floating')
    return next
  })
  ipcMain.handle('window:dock-right', () => {
    const { workAreaSize } = screen.getPrimaryDisplay()
    const { width: winW, height: winH, y: winY } = win.getBounds()
    win.setBounds({ x: workAreaSize.width - winW, y: winY, width: winW, height: winH })
  })
  ipcMain.on('window:close', () => win.close())
  ipcMain.on('window:minimize', () => win.minimize())
}

app.whenReady().then(createWindow)
app.on('window-all-closed', () => app.quit())
