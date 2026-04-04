export interface Profile {
  id: string
  name: string
  avatarColor: string
  createdAt: number
  inputMappings: Record<string, number>  // action -> gamepad button
}

export interface ProfileExport {
  version: string
  exportedAt: number
  profile: Profile
  games: {
    id: string
    title: string
    platform: string
    saveData?: string  // base64 encoded save file
    playtime: number
    lastPlayed?: number
    retroAchievementsId?: number
  }[]
}
