import { Platform } from './index'

export interface RetroAchievementsUser {
  username: string
  avatarUrl?: string
  totalPoints: number
  rank?: number
}

export interface Achievement {
  id: string
  title: string
  description: string
  iconUrl?: string
  earned: boolean
  earnedDate?: number
}

export interface GameAchievements {
  gameId: string
  title: string
  platform: Platform
  iconUrl?: string
  achievements: Achievement[]
  earned: number
  total: number
}
