import { create } from 'zustand'
import { Game, Addon, ScreenId } from '../types'

const COLS = 7
const ROWS = 3
const PAGE_SIZE = 16 // mixed grid can hold ~16 tiles

interface AppStore {
  games: Game[]
  addons: Addon[]
  selectedIndex: number
  currentPage: number
  currentScreen: ScreenId
  overlayVisible: boolean
  discordConnected: boolean
  favorites: string[]
  collections: Record<string, string[]>

  setGames: (games: Game[]) => void
  setAddons: (addons: Addon[]) => void
  setSelected: (index: number) => void
  setPage: (page: number) => void
  navigateToScreen: (screen: ScreenId) => void
  toggleOverlay: () => void
  setDiscordConnected: (v: boolean) => void
  toggleFavorite: (gameId: string) => void

  // Navigation helpers
  moveUp: () => void
  moveDown: () => void
  moveLeft: () => void
  moveRight: () => void
  nextPage: () => void
  prevPage: () => void

  selectedGame: () => Game | null
  totalPages: () => number
  pageGames: () => Game[]
}

export const useAppStore = create<AppStore>((set, get) => ({
  games: [],
  addons: [],
  selectedIndex: 0,
  currentPage: 0,
  currentScreen: 'dashboard',
  overlayVisible: false,
  discordConnected: false,
  favorites: [],
  collections: {},

  setGames: (games) => set({ games }),
  setAddons: (addons) => set({ addons }),
  setSelected: (selectedIndex) => set({ selectedIndex }),
  setPage: (currentPage) => set({ currentPage, selectedIndex: 0 }),
  navigateToScreen: (currentScreen) => set({ currentScreen, selectedIndex: 0 }),
  toggleOverlay: () => set((s) => ({ overlayVisible: !s.overlayVisible })),
  setDiscordConnected: (discordConnected) => set({ discordConnected }),
  toggleFavorite: (gameId) => set((s) => {
    const favs = s.favorites.includes(gameId)
      ? s.favorites.filter(id => id !== gameId)
      : [...s.favorites, gameId]
    return { favorites: favs }
  }),

  moveUp: () => set((s) => {
    const newIdx = s.selectedIndex - COLS
    if (newIdx < 0) return {}
    return { selectedIndex: newIdx }
  }),

  moveDown: () => set((s) => {
    const pg = get().pageGames()
    const newIdx = s.selectedIndex + COLS
    if (newIdx >= pg.length) return {}
    return { selectedIndex: newIdx }
  }),

  moveLeft: () => set((s) => {
    if (s.selectedIndex <= 0) return {}
    return { selectedIndex: s.selectedIndex - 1 }
  }),

  moveRight: () => set((s) => {
    const pg = get().pageGames()
    if (s.selectedIndex >= pg.length - 1) return {}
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

  selectedGame: () => {
    const s = get()
    const pg = s.pageGames()
    return pg[s.selectedIndex] ?? null
  },

  totalPages: () => {
    const s = get()
    return Math.max(1, Math.ceil(s.games.length / PAGE_SIZE))
  },

  pageGames: () => {
    const s = get()
    return s.games.slice(s.currentPage * PAGE_SIZE, (s.currentPage + 1) * PAGE_SIZE)
  },
}))
