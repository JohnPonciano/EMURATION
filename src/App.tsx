import React, { useEffect } from 'react'
import { TopBar } from './components/TopBar/TopBar'
import { Dashboard } from './components/Dashboard/Dashboard'
import { useAppStore } from './store/useAppStore'
import { Game } from './types'

// Mock games for dev — will be replaced by ROM scanner
const MOCK_GAMES: Game[] = [
  { id: '1', title: 'Super Mario Bros', platform: 'NES', romPath: '' },
  { id: '2', title: 'The Legend of Zelda', platform: 'NES', romPath: '' },
  { id: '3', title: 'Pokémon Red', platform: 'GB', romPath: '' },
  { id: '4', title: 'Pokémon Gold', platform: 'GBC', romPath: '', lastPlayed: Date.now() - 3600000 },
  { id: '5', title: 'Super Metroid', platform: 'SNES', romPath: '' },
  { id: '6', title: 'Donkey Kong Country', platform: 'SNES', romPath: '' },
  { id: '7', title: 'Fire Emblem', platform: 'GBA', romPath: '', lastPlayed: Date.now() - 86400000 },
  { id: '8', title: 'Castlevania', platform: 'NES', romPath: '' },
  { id: '9', title: 'Mega Man 2', platform: 'NES', romPath: '' },
  { id: '10', title: 'Chrono Trigger', platform: 'SNES', romPath: '' },
  { id: '11', title: 'Final Fantasy VI', platform: 'SNES', romPath: '' },
  { id: '12', title: 'Metroid Fusion', platform: 'GBA', romPath: '' },
  { id: '13', title: 'Kirby Super Star', platform: 'SNES', romPath: '' },
  { id: '14', title: "Yoshi's Island", platform: 'SNES', romPath: '' },
]

export default function App() {
  const setGames = useAppStore((s) => s.setGames)

  useEffect(() => {
    setGames(MOCK_GAMES)
  }, [])

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <TopBar />
      <Dashboard />
    </div>
  )
}
