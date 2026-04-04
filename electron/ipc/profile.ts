import { ipcMain, dialog, app } from 'electron'
import { join } from 'path'
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'fs'
import { ProfileExport } from '../../src/types/profile'

const savesDir = join(app.getPath('userData'), 'saves')

function ensureSavesDir() {
  if (!existsSync(savesDir)) mkdirSync(savesDir, { recursive: true })
}

// Export profile + saves to .zip
ipcMain.handle('profile:export', async (_, data: ProfileExport) => {
  const { result, filePath } = await dialog.showSaveDialog({
    title: 'Export Emuration Profile',
    defaultPath: `emuration-profile-${data.profile.name}.zip`,
    filters: [{ name: 'Emuration Profile', extensions: ['zip'] }]
  })

  if (result === 'cancel' || !filePath) return { ok: false }

  try {
    // Dynamic import to avoid bundling issues
    const AdmZip = (await import('adm-zip')).default
    const zip = new AdmZip()

    // Add profile metadata
    zip.addFile('profile.json', Buffer.from(JSON.stringify(data, null, 2)))

    // Add save files if they exist
    ensureSavesDir()
    const saveFiles = existsSync(savesDir) ? readdirSync(savesDir) : []
    for (const file of saveFiles) {
      const buf = readFileSync(join(savesDir, file))
      zip.addFile(`saves/${file}`, buf)
    }

    zip.writeZip(filePath)
    return { ok: true, path: filePath }
  } catch (err) {
    console.error('Export failed:', err)
    return { ok: false, error: String(err) }
  }
})

// Import profile from .zip
ipcMain.handle('profile:import', async () => {
  const { filePaths } = await dialog.showOpenDialog({
    title: 'Import Emuration Profile',
    filters: [{ name: 'Emuration Profile', extensions: ['zip'] }],
    properties: ['openFile']
  })

  if (!filePaths[0]) return { ok: false }

  try {
    const AdmZip = (await import('adm-zip')).default
    const zip = new AdmZip(filePaths[0])

    // Extract profile.json
    const profileEntry = zip.getEntry('profile.json')
    if (!profileEntry) return { ok: false, error: 'Invalid profile file' }

    const profileData: ProfileExport = JSON.parse(profileEntry.getData().toString('utf8'))

    // Extract saves
    ensureSavesDir()
    const saveEntries = zip.getEntries().filter(e => e.entryName.startsWith('saves/') && !e.isDirectory)
    for (const entry of saveEntries) {
      const filename = entry.entryName.replace('saves/', '')
      writeFileSync(join(savesDir, filename), entry.getData())
    }

    return { ok: true, profile: profileData }
  } catch (err) {
    console.error('Import failed:', err)
    return { ok: false, error: String(err) }
  }
})
