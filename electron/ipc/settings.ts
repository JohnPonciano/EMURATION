import { ipcMain, app, dialog } from 'electron'
import { promises as fs } from 'fs'
import * as path from 'path'

function getSettingsPath(): string {
  return path.join(app.getPath('userData'), 'settings.json')
}

export function registerSettingsIPC() {
  ipcMain.handle('settings:load', async () => {
    try {
      const data = await fs.readFile(getSettingsPath(), 'utf-8')
      return JSON.parse(data)
    } catch {
      return null // use defaults
    }
  })

  ipcMain.handle('settings:save', async (_, settings: unknown) => {
    const tmp = getSettingsPath() + '.tmp'
    await fs.writeFile(tmp, JSON.stringify(settings, null, 2), 'utf-8')
    await fs.rename(tmp, getSettingsPath())
    return true
  })

  ipcMain.handle('settings:pick-directory', async () => {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory'],
      title: 'Select ROM Directory',
    })
    if (result.canceled || result.filePaths.length === 0) return null
    return result.filePaths[0]
  })
}
