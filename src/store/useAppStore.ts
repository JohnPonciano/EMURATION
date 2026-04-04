import { create } from 'zustand'
import { Game, Addon } from '../types'

const COLS = 4
const ROWS = 3
const PAGE_SIZE = COLS * ROWS

interface AppStore {
  games: Game[]
  addons: Addon[]
  selectedIndex: number
  currentPage: number
  overlayVisible: boolean
  discordConnected: boolean

  setGames: (games: Game[]) => void
  setAddons: (addons: Addon[]) => void
  setSelected: (index: number) => void
  setPage: (page: number) => void
  toggleOverlay: () => void
  setDiscordConnected: (v: boolean) => void

  // Navigation helpers
  moveUp: () => void
  moveDown: () => void
  moveLeft: () => void
  moveRight: () => void

  selectedGame: () => Game | null
  totalPages: () => number
}

export const useAppStore = create<AppStore>((set, get) => ({
  games: [],
  addons: [],
  selectedIndex: 0,
  currentPage: 0,
  overlayVisible: false,
  discordConnected: false,

  setGames: (games) => set({ games }),
  setAddons: (addons) => set({ addons }),
  setSelected: (selectedIndex) => set({ selectedIndex }),
  setPage: (currentPage) => set({ currentPage }),
  toggleOverlay: () => set((s) => ({ overlayVisible: !s.overlayVisible })),
  setDiscordConnected: (discordConnected) => set({ discordConnected }),

  moveUp: () => set((s) => {
    const newIdx = s.selectedIndex - COLS
    if (newIdx < 0) return {}
    return { selectedIndex: newIdx }
  }),

  moveDown: () => set((s) => {
    const pageGames = s.games.slice(s.currentPage * PAGE_SIZE, (s.currentPage + 1) * PAGE_SIZE)
    const newIdx = s.selectedIndex + COLS
    if (newIdx >= pageGames.length) return {}
    return { selectedIndex: newIdx }
  }),

  moveLeft: () => set((s) => {
    if (s.selectedIndex === 0) {
      // Go to previous page
      if (s.currentPage > 0) {
        return { currentPage: s.currentPage - 1, selectedIndex: PAGE_SIZE - 1 }
      }
      return {}
    }
    return { selectedIndex: s.selectedIndex - 1 }
  }),

  moveRight: () => set((s) => {
    const pageGames = s.games.slice(s.currentPage * PAGE_SIZE, (s.currentPage + 1) * PAGE_SIZE)
    if (s.selectedIndex >= pageGames.length - 1) {
      // Go to next page
      const totalPages = Math.ceil(s.games.length / PAGE_SIZE)
      if (s.currentPage < totalPages - 1) {
        return { currentPage: s.currentPage + 1, selectedIndex: 0 }
      }
      return {}
    }
    return { selectedIndex: s.selectedIndex + 1 }
  }),

  selectedGame: () => {
    const s = get()
    const pageGames = s.games.slice(s.currentPage * PAGE_SIZE, (s.currentPage + 1) * PAGE_SIZE)
    return pageGames[s.selectedIndex] ?? null
  },

  totalPages: () => {
    const s = get()
    return Math.ceil(s.games.length / PAGE_SIZE)
  }
}))
