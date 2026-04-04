import { app, BrowserWindow, ipcMain, shell } from 'electron'
import { join } from 'path'

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged

let mainWindow: BrowserWindow | null = null
let overlayWindow: BrowserWindow | null = null

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    fullscreen: !isDev,
    frame: false,
    backgroundColor: '#1a1a2e',
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    }
  })

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    mainWindow.loadFile(join(__dirname, '../dist/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

function createOverlayWindow() {
  if (!mainWindow) return

  overlayWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    parent: mainWindow,
    modal: false,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
    }
  })

  // Load browser/guide overlay
  overlayWindow.loadURL('about:blank')
}

app.whenReady().then(() => {
  createMainWindow()
  createOverlayWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

// IPC: Toggle overlay (Shift+Tab)
ipcMain.handle('overlay:toggle', (_, url?: string) => {
  if (!overlayWindow) return

  if (overlayWindow.isVisible()) {
    overlayWindow.hide()
  } else {
    if (url) overlayWindow.loadURL(url)
    overlayWindow.show()
    overlayWindow.focus()
  }
})

// IPC: Launch game via addon
ipcMain.handle('game:launch', async (_, addonPath: string, romPath: string) => {
  // Spawn addon process
  const { spawn } = await import('child_process')
  const proc = spawn(addonPath, [romPath], { detached: false })
  return proc.pid
})

// IPC: Open external link
ipcMain.handle('shell:open', (_, url: string) => {
  shell.openExternal(url)
})
