import { ipcMain } from 'electron'
import {
  detectEmulators,
  getEmulatorForPlatform,
  launchGame,
  DetectedEmulator,
} from '../services/emulatorManager'

let cachedEmulators: DetectedEmulator[] | null = null

export function registerEmulatorIPC() {
  ipcMain.handle('emulator:detect', async () => {
    cachedEmulators = detectEmulators()
    return cachedEmulators
  })

  ipcMain.handle('emulator:launch', async (_, opts: {
    romPath: string
    platform: string
    emulatorId?: string
    extraArgs?: string[]
  }) => {
    const emulators = cachedEmulators ?? detectEmulators()
    const emulator = opts.emulatorId
      ? emulators.find(e => e.id === opts.emulatorId)
      : getEmulatorForPlatform(opts.platform, emulators)

    if (!emulator) {
      throw new Error(`No emulator found for platform: ${opts.platform}`)
    }

    const proc = launchGame(emulator.execPath, opts.romPath, opts.extraArgs)
    return { pid: proc.pid, emulatorId: emulator.id }
  })

  ipcMain.handle('emulator:list', () => {
    return cachedEmulators ?? []
  })
}
