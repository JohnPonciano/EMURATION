import { create } from 'zustand'
import { Game, Addon, ScreenId } from '../types'

const COLS = 6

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

// ── Pagination (mirrors packGrid page logic) ──────────────────────────────────
const PAGE_SIZE = 12   // conservative: guaranteed to fit a 6×3 page with any tile mix
// Real paging is done by the Dashboard component via packGrid.
// The store only needs a rough page size to partition the list.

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
  setDiscordConnected: (v) => set({ discordConnected: v }),
  toggleFavorite: (gameId) => set((s) => ({
    favorites: s.favorites.includes(gameId)
      ? s.favorites.filter(id => id !== gameId)
      : [...s.favorites, gameId],
  })),

  moveUp: () => set((s) => {
    const n = s.selectedIndex - COLS
    return n >= 0 ? { selectedIndex: n } : {}
  }),

  moveDown: () => set((s) => {
    const pg = get().pageGames()
    const n = s.selectedIndex + COLS
    return n < pg.length ? { selectedIndex: n } : {}
  }),

  moveLeft: () => set((s) => {
    if (s.selectedIndex > 0) return { selectedIndex: s.selectedIndex - 1 }
    return {}
  }),

  moveRight: () => set((s) => {
    const pg = get().pageGames()
    if (s.selectedIndex < pg.length - 1) return { selectedIndex: s.selectedIndex + 1 }
    return {}
  }),

  nextPage: () => set((s) => {
    const total = get().totalPages()
    return s.currentPage < total - 1
      ? { currentPage: s.currentPage + 1, selectedIndex: 0 }
      : {}
  }),

  prevPage: () => set((s) =>
    s.currentPage > 0
      ? { currentPage: s.currentPage - 1, selectedIndex: 0 }
      : {},
  ),

  selectedGame: () => {
    const s = get()
    return get().pageGames()[s.selectedIndex] ?? null
  },

  totalPages: () => {
    const { games } = get()
    return Math.max(1, Math.ceil(games.length / PAGE_SIZE))
  },

  pageGames: () => {
    const { games, currentPage } = get()
    return games.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE)
  },
}))
