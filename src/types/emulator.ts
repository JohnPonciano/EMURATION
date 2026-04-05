import { Platform } from './index'

export interface EmulatorProfile {
  name: string
  args: string[]
  env?: Record<string, string>
}

export interface EmulatorConfig {
  id: string
  name: string
  execPath: string
  platforms: Platform[]
  defaultArgs: string[]
  profiles: EmulatorProfile[]
}

export interface PerGameConfig {
  gameId: string
  emulatorId: string
  profileName?: string
  customArgs?: string[]
}
