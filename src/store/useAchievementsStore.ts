import { create } from 'zustand'
import { RetroAchievementsUser, GameAchievements } from '../types/achievements'
import { Platform } from '../types'

type AchievementFilter = 'platform' | 'recent' | 'completion'
type ViewMode = 'grid' | 'list'

interface AchievementsStore {
  user: RetroAchievementsUser | null
  games: GameAchievements[]
  activeFilter: AchievementFilter
  activePlatform: Platform | null
  viewMode: ViewMode
  selectedIndex: number
  currentPage: number

  setUser: (user: RetroAchievementsUser | null) => void
  setGames: (games: GameAchievements[]) => void
  setFilter: (filter: AchievementFilter) => void
  setPlatform: (platform: Platform | null) => void
  toggleViewMode: () => void
  setSelected: (index: number) => void

  moveUp: () => void
  moveDown: () => void
  moveLeft: () => void
  moveRight: () => void
  nextPage: () => void
  prevPage: () => void

  filteredGames: () => GameAchievements[]
  totalPages: () => number
}

const CARDS_PER_PAGE = 4 // 2x2 grid
const COLS = 2

export const useAchievementsStore = create<AchievementsStore>((set, get) => ({
  user: null,
  games: [],
  activeFilter: 'platform',
  activePlatform: null,
  viewMode: 'grid',
  selectedIndex: 0,
  currentPage: 0,

  setUser: (user) => set({ user }),
  setGames: (games) => set({ games }),
  setFilter: (activeFilter) => set({ activeFilter, selectedIndex: 0, currentPage: 0 }),
  setPlatform: (activePlatform) => set({ activePlatform, selectedIndex: 0, currentPage: 0 }),
  toggleViewMode: () => set((s) => ({ viewMode: s.viewMode === 'grid' ? 'list' : 'grid' })),
  setSelected: (selectedIndex) => set({ selectedIndex }),

  moveUp: () => set((s) => {
    const newIdx = s.selectedIndex - COLS
    if (newIdx < 0) return {}
    return { selectedIndex: newIdx }
  }),

  moveDown: () => set((s) => {
    const filtered = get().filteredGames()
    const pageGames = filtered.slice(s.currentPage * CARDS_PER_PAGE, (s.currentPage + 1) * CARDS_PER_PAGE)
    const newIdx = s.selectedIndex + COLS
    if (newIdx >= pageGames.length) return {}
    return { selectedIndex: newIdx }
  }),

  moveLeft: () => set((s) => {
    if (s.selectedIndex <= 0) return {}
    return { selectedIndex: s.selectedIndex - 1 }
  }),

  moveRight: () => set((s) => {
    const filtered = get().filteredGames()
    const pageGames = filtered.slice(s.currentPage * CARDS_PER_PAGE, (s.currentPage + 1) * CARDS_PER_PAGE)
    if (s.selectedIndex >= pageGames.length - 1) return {}
    return { selectedIndex: s.selectedIndex + 1 }
  }),

  nextPage: () => set((s) => {
    const total = get().totalPages()
    if (s.currentPage >= total - 1) return {}
    return { currentPage: s.currentPage + 1, selectedIndex: 0 }
  }),

  prevPage: () => set((s) => {
    if (s.currentPage <= 0) return {}
    return { currentPage: s.currentPage - 1, selectedIndex: 0 }
  }),

  filteredGames: () => {
    const s = get()
    let filtered = [...s.games]

    if (s.activePlatform) {
      filtered = filtered.filter(g => g.platform === s.activePlatform)
    }

    switch (s.activeFilter) {
      case 'recent':
        filtered.sort((a, b) => {
          const aMax = Math.max(...a.achievements.filter(x => x.earned && x.earnedDate).map(x => x.earnedDate!), 0)
          const bMax = Math.max(...b.achievements.filter(x => x.earned && x.earnedDate).map(x => x.earnedDate!), 0)
          return bMax - aMax
        })
        break
      case 'completion':
        filtered.sort((a, b) => {
          const aRatio = a.total > 0 ? a.earned / a.total : 0
          const bRatio = b.total > 0 ? b.earned / b.total : 0
          return bRatio - aRatio
        })
        break
      default:
        break
    }

    return filtered
  },

  totalPages: () => {
    const filtered = get().filteredGames()
    return Math.max(1, Math.ceil(filtered.length / CARDS_PER_PAGE))
  },
}))
