import { ipcMain, BrowserWindow } from 'electron'
import { scanDirectories, watchDirectories, ScannedGame } from '../services/romScanner'

let stopWatcher: (() => void) | null = null

export function registerScannerIPC(mainWindow: BrowserWindow | null) {
  ipcMain.handle('scanner:scan', async (_, dirs: string[]) => {
    const games: ScannedGame[] = []
    await scanDirectories(dirs, (game) => {
      games.push(game)
      // Stream progress to renderer
      mainWindow?.webContents.send('scanner:progress', game)
    })
    return games
  })

  ipcMain.handle('scanner:watch', (_, dirs: string[]) => {
    stopWatcher?.()
    stopWatcher = watchDirectories(dirs, (event, filePath) => {
      mainWindow?.webContents.send('scanner:changed', { event, filePath })
    })
  })

  ipcMain.handle('scanner:stop-watch', () => {
    stopWatcher?.()
    stopWatcher = null
  })
}
