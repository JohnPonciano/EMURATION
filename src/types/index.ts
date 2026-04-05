export type Platform =
  | 'NES' | 'SNES' | 'GB' | 'GBC' | 'GBA' | 'N64'
  | 'NDS' | '3DS'
  | 'GC' | 'WII' | 'WIIU' | 'SWITCH'
  | 'PS1' | 'PS2' | 'PSP'
  | 'GENESIS' | 'SATURN' | 'DREAMCAST'
  | 'NATIVE'

export type TileSize = 'normal' | 'wide' | 'tall' | 'large'

export type ScreenId = 'dashboard' | 'achievements' | 'settings' | 'gameDetails' | 'collections'

export interface Game {
  id: string
  title: string
  platform: Platform
  romPath: string
  coverPath?: string
  backgroundPath?: string
  videoPath?: string
  description?: string
  lastPlayed?: number
  playtime?: number // seconds
  retroAchievementsId?: number
  tileSize?: TileSize
  favorite?: boolean
  tags?: string[]
  collection?: string
  featured?: boolean
  // system tiles (Settings, Profiles, etc.)
  systemTile?: boolean
  systemAction?: string
  systemIcon?: string
}

export interface Addon {
  id: string
  name: string
  version: string
  platforms: Platform[]
  execPath: string
  enabled: boolean
}

export interface InputMapping {
  gamepadButton: number
  action: string
}

export interface AppState {
  games: Game[]
  addons: Addon[]
  selectedIndex: number
  currentPage: number
  currentScreen: ScreenId
  overlayVisible: boolean
  discordConnected: boolean
  favorites: string[]
  collections: Record<string, string[]>
}
