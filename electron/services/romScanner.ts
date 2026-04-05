import { promises as fs } from 'fs'
import * as path from 'path'
import * as crypto from 'crypto'

type Platform =
  | 'NES' | 'SNES' | 'GB' | 'GBC' | 'GBA' | 'N64'
  | 'NDS' | '3DS' | 'GC' | 'WII' | 'WIIU' | 'SWITCH'
  | 'PS1' | 'PS2' | 'PSP' | 'GENESIS' | 'SATURN' | 'DREAMCAST'
  | 'NATIVE'

export interface ScannedGame {
  id: string
  title: string
  platform: Platform
  romPath: string
  coverPath?: string
}

const EXT_TO_PLATFORM: Record<string, Platform> = {
  // Nintendo
  '.nes': 'NES',
  '.smc': 'SNES', '.sfc': 'SNES',
  '.gb':  'GB',
  '.gbc': 'GBC',
  '.gba': 'GBA',
  '.n64': 'N64', '.z64': 'N64', '.v64': 'N64',
  '.nds': 'NDS',
  '.3ds': '3DS', '.cia': '3DS',
  '.wbfs': 'WII', '.wad': 'WII',
  '.nsp': 'SWITCH', '.xci': 'SWITCH',
  // Sony
  '.bin': 'PS1', '.cue': 'PS1', '.img': 'PS1',
  '.iso': 'PS2',
  '.cso': 'PSP', '.pbp': 'PSP',
  // Sega
  '.md': 'GENESIS', '.gen': 'GENESIS', '.smd': 'GENESIS',
  '.cdr': 'SATURN',
  '.gdi': 'DREAMCAST', '.cdi': 'DREAMCAST',
  // Native
  '.sh': 'NATIVE', '.AppImage': 'NATIVE', '.desktop': 'NATIVE',
}

function makeId(filePath: string): string {
  return crypto.createHash('md5').update(filePath).digest('hex').slice(0, 12)
}

function titleFromFilename(name: string): string {
  // Remove extension, replace underscores/hyphens with spaces, trim region tags
  return name
    .replace(/\.[^.]+$/, '')
    .replace(/[_\-]/g, ' ')
    .replace(/\s*\([^)]*\)/g, '') // remove (USA), (Europe), etc.
    .replace(/\s*\[[^\]]*\]/g, '') // remove [!], [T-En], etc.
    .trim()
}

async function* walkDir(dir: string): AsyncGenerator<string> {
  let entries: import('fs').Dirent[]
  try {
    entries = await fs.readdir(dir, { withFileTypes: true }) as import('fs').Dirent[]
  } catch {
    return
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      yield* walkDir(full)
    } else if (entry.isFile()) {
      yield full
    }
  }
}

export async function scanDirectories(
  dirs: string[],
  onProgress?: (found: ScannedGame) => void
): Promise<ScannedGame[]> {
  const games: ScannedGame[] = []
  const seen = new Set<string>()

  for (const dir of dirs) {
    for await (const filePath of walkDir(dir)) {
      const ext = path.extname(filePath).toLowerCase()
      const platform = EXT_TO_PLATFORM[ext]
      if (!platform) continue

      const id = makeId(filePath)
      if (seen.has(id)) continue
      seen.add(id)

      const title = titleFromFilename(path.basename(filePath))
      const game: ScannedGame = { id, title, platform, romPath: filePath }
      games.push(game)
      onProgress?.(game)
    }
  }

  return games.sort((a, b) => a.title.localeCompare(b.title))
}

export function watchDirectories(
  dirs: string[],
  onChange: (event: 'add' | 'remove', filePath: string) => void
): () => void {
  const watchers: ReturnType<typeof import('fs').watch>[] = []

  for (const dir of dirs) {
    try {
      const watcher = require('fs').watch(dir, { recursive: true }, (event: string, filename: string | null) => {
        if (!filename) return
        const ext = path.extname(filename).toLowerCase()
        if (!EXT_TO_PLATFORM[ext]) return
        const filePath = path.join(dir, filename)
        if (event === 'rename') {
          // Could be add or remove — check existence
          fs.access(filePath).then(() => onChange('add', filePath)).catch(() => onChange('remove', filePath))
        }
      })
      watchers.push(watcher)
    } catch {
      // Directory may not exist or not be watchable
    }
  }

  return () => watchers.forEach(w => w.close())
}
