import { spawn, ChildProcess, execSync } from 'child_process'
import * as path from 'path'
import * as fs from 'fs'

type Platform = string

interface EmulatorEntry {
  id: string
  name: string
  execPath: string
  platforms: Platform[]
  buildArgs: (romPath: string, extra?: string[]) => string[]
  detect: () => string | null
}

// Known emulator locations on Linux
const RETROARCH_PATHS = [
  '/usr/bin/retroarch',
  '/usr/local/bin/retroarch',
  '/home/deck/.var/app/org.libretro.RetroArch/files/retroarch',
  '/var/lib/flatpak/app/org.libretro.RetroArch',
]

const DOLPHIN_PATHS = [
  '/usr/bin/dolphin-emu',
  '/usr/bin/dolphin-emu-qt2',
  '/usr/local/bin/dolphin-emu',
]

const PCSX2_PATHS = [
  '/usr/bin/pcsx2',
  '/usr/bin/pcsx2-qt',
  '/usr/local/bin/pcsx2',
]

const YUZU_PATHS = [
  '/usr/bin/yuzu',
  '/home/deck/.var/app/org.yuzu_emu.yuzu/files/yuzu',
]

const RYUJINX_PATHS = [
  '/usr/bin/Ryujinx',
  path.join(process.env.HOME ?? '', '.local', 'share', 'ryujinx', 'publish', 'Ryujinx'),
]

function findFirst(candidates: string[]): string | null {
  for (const p of candidates) {
    if (fs.existsSync(p) && fs.statSync(p).isFile()) return p
  }
  // Try PATH
  return null
}

function findInPath(bin: string): string | null {
  try {
    const result = execSync(`which ${bin}`, { encoding: 'utf-8', stdio: ['pipe', 'pipe', 'ignore'] })
    return result.trim() || null
  } catch {
    return null
  }
}

export const EMULATORS: EmulatorEntry[] = [
  {
    id: 'retroarch',
    name: 'RetroArch',
    execPath: '',
    platforms: ['NES', 'SNES', 'GB', 'GBC', 'GBA', 'N64', 'NDS', 'PS1', 'GENESIS', 'SATURN', 'DREAMCAST'],
    buildArgs: (romPath, extra = []) => [...extra, romPath],
    detect: () => findFirst(RETROARCH_PATHS) ?? findInPath('retroarch'),
  },
  {
    id: 'dolphin',
    name: 'Dolphin',
    execPath: '',
    platforms: ['GC', 'WII'],
    buildArgs: (romPath) => ['--exec', romPath, '--batch'],
    detect: () => findFirst(DOLPHIN_PATHS) ?? findInPath('dolphin-emu') ?? findInPath('dolphin-emu-qt2'),
  },
  {
    id: 'pcsx2',
    name: 'PCSX2',
    execPath: '',
    platforms: ['PS2'],
    buildArgs: (romPath) => [romPath, '--fullscreen', '--nogui'],
    detect: () => findFirst(PCSX2_PATHS) ?? findInPath('pcsx2') ?? findInPath('pcsx2-qt'),
  },
  {
    id: 'yuzu',
    name: 'Yuzu',
    execPath: '',
    platforms: ['SWITCH'],
    buildArgs: (romPath) => [romPath],
    detect: () => findFirst(YUZU_PATHS) ?? findInPath('yuzu'),
  },
  {
    id: 'ryujinx',
    name: 'Ryujinx',
    execPath: '',
    platforms: ['SWITCH'],
    buildArgs: (romPath) => [romPath],
    detect: () => findFirst(RYUJINX_PATHS) ?? findInPath('Ryujinx'),
  },
]

// Default emulator per platform (order matters — first detected wins)
const PLATFORM_PRIORITY: Record<string, string[]> = {
  NES:       ['retroarch'],
  SNES:      ['retroarch'],
  GB:        ['retroarch'],
  GBC:       ['retroarch'],
  GBA:       ['retroarch'],
  N64:       ['retroarch'],
  NDS:       ['retroarch'],
  PS1:       ['retroarch'],
  PS2:       ['pcsx2'],
  PSP:       ['retroarch'],
  GC:        ['dolphin'],
  WII:       ['dolphin'],
  SWITCH:    ['yuzu', 'ryujinx'],
  GENESIS:   ['retroarch'],
  SATURN:    ['retroarch'],
  DREAMCAST: ['retroarch'],
}

export interface DetectedEmulator {
  id: string
  name: string
  execPath: string
  platforms: Platform[]
}

export function detectEmulators(): DetectedEmulator[] {
  return EMULATORS
    .map(e => ({ ...e, execPath: e.detect() ?? '' }))
    .filter(e => e.execPath !== '')
}

export function getEmulatorForPlatform(
  platform: string,
  detected: DetectedEmulator[]
): DetectedEmulator | null {
  const priority = PLATFORM_PRIORITY[platform] ?? []
  for (const id of priority) {
    const found = detected.find(e => e.id === id)
    if (found) return found
  }
  // Fallback: any emulator that supports this platform
  return detected.find(e => e.platforms.includes(platform)) ?? null
}

export function launchGame(
  execPath: string,
  romPath: string,
  args: string[] = []
): ChildProcess {
  const proc = spawn(execPath, [...args, romPath], {
    detached: false,
    stdio: 'ignore',
  })
  proc.unref()
  return proc
}
