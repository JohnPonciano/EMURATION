import { create } from 'zustand'
import { AppSettings, DEFAULT_SETTINGS } from '../types/settings'

interface SettingsStore {
  settings: AppSettings
  selectedCategory: number
  selectedItem: number

  setSettings: (settings: AppSettings) => void
  updateSettings: (partial: Partial<AppSettings>) => void
  addRomDirectory: (path: string) => void
  removeRomDirectory: (path: string) => void
  setTheme: (themeId: string) => void
  setSelectedCategory: (index: number) => void
  setSelectedItem: (index: number) => void
}

export const useSettingsStore = create<SettingsStore>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  selectedCategory: 0,
  selectedItem: 0,

  setSettings: (settings) => set({ settings }),

  updateSettings: (partial) => set((s) => ({
    settings: { ...s.settings, ...partial }
  })),

  addRomDirectory: (path) => set((s) => ({
    settings: {
      ...s.settings,
      romDirectories: [...s.settings.romDirectories, path]
    }
  })),

  removeRomDirectory: (path) => set((s) => ({
    settings: {
      ...s.settings,
      romDirectories: s.settings.romDirectories.filter(d => d !== path)
    }
  })),

  setTheme: (themeId) => set((s) => ({
    settings: { ...s.settings, themeId }
  })),

  setSelectedCategory: (selectedCategory) => set({ selectedCategory, selectedItem: 0 }),
  setSelectedItem: (selectedItem) => set({ selectedItem }),
}))
