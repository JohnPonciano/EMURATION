import { EmulatorConfig, PerGameConfig } from './emulator'

export interface DisplaySettings {
  resolution: string
  fullscreen: boolean
  animations: boolean
  vsync: boolean
}

export interface RetroAchievementsSettings {
  username: string
  apiKey: string
  enabled: boolean
}

export interface AppSettings {
  romDirectories: string[]
  emulators: EmulatorConfig[]
  perGameConfigs: PerGameConfig[]
  retroAchievements: RetroAchievementsSettings
  display: DisplaySettings
  themeId: string
  locale: string
}

export const DEFAULT_SETTINGS: AppSettings = {
  romDirectories: [],
  emulators: [],
  perGameConfigs: [],
  retroAchievements: {
    username: '',
    apiKey: '',
    enabled: false,
  },
  display: {
    resolution: '1280x800',
    fullscreen: true,
    animations: true,
    vsync: true,
  },
  themeId: 'default',
  locale: 'en',
}
