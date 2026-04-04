export interface Game {
  id: string
  title: string
  platform: 'NES' | 'SNES' | 'GBA' | 'GB' | 'GBC' | 'N64' | 'PS1' | 'GENESIS'
  romPath: string
  coverPath?: string
  lastPlayed?: number
  playtime?: number // seconds
  retroAchievementsId?: number
}

export interface Addon {
  id: string
  name: string
  version: string
  platforms: Game['platform'][]
  execPath: string   // path to the emulator binary or WASM loader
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
  overlayVisible: boolean
  discordConnected: boolean
}
