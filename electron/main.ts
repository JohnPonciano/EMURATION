import { app, BrowserWindow, ipcMain, shell, powerMonitor } from 'electron'
import { join } from 'path'
import { registerScannerIPC } from './ipc/scanner'
import { registerEmulatorIPC } from './ipc/emulator'
import { registerSettingsIPC } from './ipc/settings'
import { isSteamDeck } from './services/steamIntegration'

// CLI mode: if --cli flag is passed, run headless and skip UI
if (process.argv.includes('--cli')) {
  import('./cli').then(({ runCLI }) => runCLI(process.argv)).catch(console.error)
} else {
  startApp()
}

function startApp() {
  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged

  let mainWindow: BrowserWindow | null = null
  let overlayWindow: BrowserWindow | null = null

  function createMainWindow() {
    mainWindow = new BrowserWindow({
      width: 1280,
      height: 800,
      fullscreen: !isDev,
      frame: false,
      backgroundColor: '#d2d6e0',
      webPreferences: {
        preload: join(__dirname, 'preload.js'),
        contextIsolation: true,
        nodeIntegration: false,
      },
    })

    if (isDev) {
      mainWindow.loadURL('http://localhost:5173')
      mainWindow.webContents.openDevTools({ mode: 'detach' })
    } else {
      mainWindow.loadFile(join(__dirname, '../dist/index.html'))
    }

    mainWindow.on('closed', () => { mainWindow = null })

    // Power monitor events (suspend/resume for Steam Deck)
    powerMonitor.on('suspend', () => mainWindow?.webContents.send('power:suspend'))
    powerMonitor.on('resume',  () => mainWindow?.webContents.send('power:resume'))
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
      },
    })
    overlayWindow.loadURL('about:blank')
  }

  app.whenReady().then(() => {
    createMainWindow()
    createOverlayWindow()

    // Register all IPC modules
    registerScannerIPC(mainWindow)
    registerEmulatorIPC()
    registerSettingsIPC()

    // Overlay toggle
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

    // Shell open
    ipcMain.handle('shell:open', (_, url: string) => shell.openExternal(url))

    // System info
    ipcMain.handle('system:isSteamDeck', () => isSteamDeck())
    ipcMain.handle('system:getBattery', async () => {
      // powerMonitor doesn't expose battery directly in all Electron versions;
      // return a stub — real impl would use UPower via dbus on Linux
      return { level: 80, charging: false }
    })

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createMainWindow()
    })
  })

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit()
  })
}
