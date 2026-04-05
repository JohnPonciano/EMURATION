import React, { useEffect } from 'react'
import { TopBar } from './components/TopBar/TopBar'
import { AppRouter } from './components/Router/AppRouter'
import { useAppStore } from './store/useAppStore'
import { useAchievementsStore } from './store/useAchievementsStore'
import { useSettingsStore } from './store/useSettingsStore'
import { Game } from './types'
import { GameAchievements } from './types/achievements'
import { applyTheme } from './utils/themeLoader'
import { detectSteamDeck } from './utils/steamDeck'

const now = Date.now()
const ONE_DAY = 86400000

// Rich mock game library matching the visual style of the reference images
const MOCK_GAMES: Game[] = [
  // Featured tile (recently played → wide)
  {
    id: '1',
    title: "Kirby's Dream Land 3",
    platform: 'SNES',
    romPath: '',
    lastPlayed: now - ONE_DAY * 0.5,
    tileSize: 'wide',
    featured: true,
  },
  // Row 1 normals
  { id: '2',  title: 'Pokémon Blue',         platform: 'GB',     romPath: '', coverPath: '' },
  { id: '3',  title: 'Pokémon Yellow',        platform: 'GB',     romPath: '' },
  { id: '4',  title: 'Hollow Knight',         platform: 'NATIVE', romPath: '' },
  { id: '5',  title: 'Wii Sports',            platform: 'WII',    romPath: '', systemTile: false },
  { id: '6',  title: 'Mii Channel',           platform: 'WII',    romPath: '', systemTile: false },
  { id: '7',  title: 'Tomodachi Life',        platform: '3DS',    romPath: '' },
  // Row 2
  { id: '8',  title: 'Super Mario Bros',      platform: 'NES',    romPath: '', lastPlayed: now - ONE_DAY * 60 },
  { id: '9',  title: 'The Legend of Zelda',   platform: 'NES',    romPath: '' },
  { id: '10', title: 'EarthBound',            platform: 'SNES',   romPath: '' },
  {
    id: '11',
    title: 'Animal Crossing',
    platform: 'GC',
    romPath: '',
    lastPlayed: now - ONE_DAY * 45,
    tileSize: 'wide',
  },
  // Large tile (showcase — spans 2 rows)
  {
    id: '12',
    title: 'Super Smash Bros.',
    platform: 'GC',
    romPath: '',
    tileSize: 'large',
  },
  // Row 3
  { id: '13', title: 'Zelda: Link Awakening', platform: 'GB',     romPath: '' },
  { id: '14', title: "Yoshi's Island",         platform: 'SNES',   romPath: '' },
  {
    id: '15',
    title: 'Kirby Superstar Ultra',
    platform: 'NDS',
    romPath: '',
    tileSize: 'wide',
  },

  // System tiles
  { id: 'sys-1', title: 'RetroAchievements', platform: 'NATIVE', romPath: '', systemTile: true, systemAction: 'achievements' },
  { id: 'sys-2', title: 'Settings',          platform: 'NATIVE', romPath: '', systemTile: true, systemAction: 'settings' },

  // Page 2
  { id: '16', title: 'Mega Man 2',            platform: 'NES',    romPath: '' },
  { id: '17', title: 'Chrono Trigger',        platform: 'SNES',   romPath: '' },
  { id: '18', title: 'Final Fantasy VI',      platform: 'SNES',   romPath: '' },
  { id: '19', title: 'Metroid Fusion',        platform: 'GBA',    romPath: '' },
  { id: '20', title: 'Fire Emblem',           platform: 'GBA',    romPath: '', lastPlayed: now - ONE_DAY },
  { id: '21', title: 'Pokémon Emerald',       platform: 'GBA',    romPath: '' },
  { id: '22', title: 'Castlevania',           platform: 'NES',    romPath: '' },
  { id: '23', title: 'Donkey Kong Country',   platform: 'SNES',   romPath: '' },
  { id: '24', title: 'Super Metroid',         platform: 'SNES',   romPath: '' },
  { id: '25', title: 'Star Fox 64',           platform: 'N64',    romPath: '' },
  { id: '26', title: 'Mario Kart 64',         platform: 'N64',    romPath: '' },
  { id: '27', title: 'Goldeneye 007',         platform: 'N64',    romPath: '' },
  { id: '28', title: 'Crash Bandicoot',       platform: 'PS1',    romPath: '' },
  { id: '29', title: 'Spyro the Dragon',      platform: 'PS1',    romPath: '' },
  { id: '30', title: 'Sonic the Hedgehog',    platform: 'GENESIS', romPath: '' },
  { id: '31', title: 'Streets of Rage 2',     platform: 'GENESIS', romPath: '' },
]

// Mock RetroAchievements data
const MOCK_ACHIEVEMENTS: GameAchievements[] = [
  {
    gameId: 'ra-1',
    title: 'Ape Escape P!',
    platform: 'PSP',
    earned: 64,
    total: 93,
    achievements: Array.from({ length: 10 }, (_, i) => ({
      id: `ra1-${i}`,
      title: `Achievement ${i}`,
      description: '',
      earned: i < 6,
    })),
  },
  {
    gameId: 'ra-2',
    title: 'Black Rock Shooter: The Game',
    platform: 'PSP',
    earned: 105,
    total: 105,
    achievements: Array.from({ length: 10 }, (_, i) => ({
      id: `ra2-${i}`,
      title: `Achievement ${i}`,
      description: '',
      earned: true,
      earnedDate: now - ONE_DAY * (10 - i),
    })),
  },
  {
    gameId: 'ra-3',
    title: 'Loco Roco',
    platform: 'PSP',
    earned: 4,
    total: 101,
    achievements: Array.from({ length: 8 }, (_, i) => ({
      id: `ra3-${i}`,
      title: `Achievement ${i}`,
      description: '',
      earned: i < 2,
    })),
  },
  {
    gameId: 'ra-4',
    title: 'WipEout Pure',
    platform: 'PSP',
    earned: 9,
    total: 237,
    achievements: Array.from({ length: 8 }, (_, i) => ({
      id: `ra4-${i}`,
      title: `Achievement ${i}`,
      description: '',
      earned: i < 2,
    })),
  },
  {
    gameId: 'ra-5',
    title: 'Mega Man 2',
    platform: 'NES',
    earned: 18,
    total: 30,
    achievements: Array.from({ length: 7 }, (_, i) => ({
      id: `ra5-${i}`,
      title: `Achievement ${i}`,
      description: '',
      earned: i < 4,
    })),
  },
  {
    gameId: 'ra-6',
    title: 'Super Mario Bros',
    platform: 'NES',
    earned: 25,
    total: 25,
    achievements: Array.from({ length: 7 }, (_, i) => ({
      id: `ra6-${i}`,
      title: `Achievement ${i}`,
      description: '',
      earned: true,
    })),
  },
]

export default function App() {
  const setGames = useAppStore((s) => s.setGames)
  const setAchievements = useAchievementsStore((s) => s.setGames)
  const setAchievementsUser = useAchievementsStore((s) => s.setUser)
  const settingsStore = useSettingsStore()

  useEffect(() => {
    setGames(MOCK_GAMES)
    setAchievements(MOCK_ACHIEVEMENTS)
    setAchievementsUser({
      username: 'iShade',
      totalPoints: 892,
    })
  }, [])

  // Apply theme from settings on load
  useEffect(() => {
    applyTheme(settingsStore.settings.themeId)
  }, [settingsStore.settings.themeId])

  // Detect Steam Deck on mount
  useEffect(() => {
    detectSteamDeck().then(isDeck => {
      if (isDeck) console.info('[Emuration] Running on Steam Deck')
    })
  }, [])

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <TopBar />
      <AppRouter />
    </div>
  )
}
