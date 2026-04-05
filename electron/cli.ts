/**
 * EMURATION CLI Mode
 * Run with: emuration --cli <command> [args]
 *
 * Commands:
 *   scan [dir1] [dir2] ...   Scan directories for ROMs
 *   list                     List scanned games (from cache)
 *   launch <romPath>          Launch a game with auto-detected emulator
 *   config                   Print current settings
 *   emulators                List detected emulators
 */

import { scanDirectories } from './services/romScanner'
import { detectEmulators, getEmulatorForPlatform, launchGame } from './services/emulatorManager'

const EXT_TO_PLATFORM: Record<string, string> = {
  '.nes': 'NES', '.smc': 'SNES', '.sfc': 'SNES',
  '.gb': 'GB', '.gbc': 'GBC', '.gba': 'GBA',
  '.n64': 'N64', '.z64': 'N64', '.nds': 'NDS',
  '.iso': 'PS2', '.bin': 'PS1', '.cso': 'PSP',
  '.md': 'GENESIS', '.gen': 'GENESIS',
}

function print(msg: string) { process.stdout.write(msg + '\n') }
function err(msg: string)   { process.stderr.write('[ERROR] ' + msg + '\n') }

export async function runCLI(argv: string[]): Promise<void> {
  const cliIdx = argv.indexOf('--cli')
  const args = argv.slice(cliIdx + 1)
  const command = args[0]

  print('')
  print('  EMURATION CLI v0.1.0')
  print('  ─────────────────────')
  print('')

  switch (command) {
    case 'scan': {
      const dirs = args.slice(1)
      if (dirs.length === 0) {
        err('Usage: emuration --cli scan <dir1> [dir2] ...')
        process.exit(1)
      }
      print(`Scanning ${dirs.length} director${dirs.length === 1 ? 'y' : 'ies'}...`)
      print('')
      let count = 0
      const games = await scanDirectories(dirs, (game) => {
        count++
        print(`  [${String(count).padStart(4)}] ${game.platform.padEnd(8)} ${game.title}`)
      })
      print('')
      print(`Found ${games.length} games.`)
      break
    }

    case 'emulators': {
      print('Detecting installed emulators...')
      print('')
      const emulators = detectEmulators()
      if (emulators.length === 0) {
        print('  No emulators detected.')
        print('  Install RetroArch, Dolphin, PCSX2, or Yuzu.')
      } else {
        for (const e of emulators) {
          print(`  ✓ ${e.name.padEnd(16)} ${e.execPath}`)
          print(`      Platforms: ${e.platforms.join(', ')}`)
        }
      }
      break
    }

    case 'launch': {
      const romPath = args[1]
      if (!romPath) {
        err('Usage: emuration --cli launch <romPath>')
        process.exit(1)
      }
      const path = await import('path')
      const ext = path.extname(romPath).toLowerCase()
      const platform = EXT_TO_PLATFORM[ext]
      if (!platform) {
        err(`Unknown ROM format: ${ext}`)
        process.exit(1)
      }
      const emulators = detectEmulators()
      const emulator = getEmulatorForPlatform(platform, emulators)
      if (!emulator) {
        err(`No emulator found for platform: ${platform}`)
        process.exit(1)
      }
      print(`Launching: ${romPath}`)
      print(`Emulator:  ${emulator.name} (${emulator.execPath})`)
      const proc = launchGame(emulator.execPath, romPath)
      print(`PID: ${proc.pid}`)
      break
    }

    case 'config': {
      const { app } = await import('electron')
      const fs = await import('fs')
      const path = await import('path')
      const settingsPath = path.join(app.getPath('userData'), 'settings.json')
      try {
        const data = fs.readFileSync(settingsPath, 'utf-8')
        print('Current settings:')
        print('')
        print(data)
      } catch {
        print('No settings file found. Using defaults.')
        print(`Settings will be created at: ${settingsPath}`)
      }
      break
    }

    default: {
      print('Commands:')
      print('  scan <dir...>     Scan directories for ROMs')
      print('  emulators         List detected emulators')
      print('  launch <rom>      Launch a ROM with auto-detected emulator')
      print('  config            Show current configuration')
      print('')
      print('Examples:')
      print('  emuration --cli scan ~/ROMs ~/Games')
      print('  emuration --cli launch ~/ROMs/NES/mario.nes')
      print('  emuration --cli emulators')
    }
  }

  process.exit(0)
}
