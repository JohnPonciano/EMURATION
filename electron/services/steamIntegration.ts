import { promises as fs } from 'fs'
import * as path from 'path'
import * as os from 'os'

export interface SteamGame {
  appId: string
  name: string
  installDir: string
  execPath?: string
}

function getSteamRoot(): string {
  // SteamOS / Steam Deck
  if (process.env.HOME?.includes('deck')) {
    return path.join(os.homedir(), '.local', 'share', 'Steam')
  }
  return path.join(os.homedir(), '.steam', 'steam')
}

async function getLibraryFolders(steamRoot: string): Promise<string[]> {
  const vdfPath = path.join(steamRoot, 'steamapps', 'libraryfolders.vdf')
  try {
    const content = await fs.readFile(vdfPath, 'utf-8')
    const folders: string[] = [path.join(steamRoot, 'steamapps')]

    // Simple VDF parser — extract path values
    const pathRegex = /"path"\s+"([^"]+)"/g
    let match
    while ((match = pathRegex.exec(content)) !== null) {
      folders.push(path.join(match[1], 'steamapps'))
    }
    return folders
  } catch {
    return []
  }
}

async function readManifests(steamappsDir: string): Promise<SteamGame[]> {
  const games: SteamGame[] = []
  try {
    const entries = await fs.readdir(steamappsDir)
    for (const entry of entries) {
      if (!entry.startsWith('appmanifest_') || !entry.endsWith('.acf')) continue
      try {
        const content = await fs.readFile(path.join(steamappsDir, entry), 'utf-8')
        const appId = entry.replace('appmanifest_', '').replace('.acf', '')
        const nameMatch = /"name"\s+"([^"]+)"/.exec(content)
        const dirMatch = /"installdir"\s+"([^"]+)"/.exec(content)
        if (nameMatch && dirMatch) {
          games.push({
            appId,
            name: nameMatch[1],
            installDir: path.join(steamappsDir, 'common', dirMatch[1]),
          })
        }
      } catch {
        // skip unreadable manifests
      }
    }
  } catch {
    // steamapps dir doesn't exist
  }
  return games
}

export async function getSteamLibrary(): Promise<SteamGame[]> {
  const steamRoot = getSteamRoot()
  const folders = await getLibraryFolders(steamRoot)
  const games: SteamGame[] = []
  for (const folder of folders) {
    const manifests = await readManifests(folder)
    games.push(...manifests)
  }
  return games
}

export function isSteamDeck(): boolean {
  return (
    process.env.STEAM_DECK === '1' ||
    process.env.HOME?.includes('deck') === true ||
    process.env.SteamOS === '1'
  )
}
