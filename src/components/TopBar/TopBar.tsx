import React, { useState, useEffect } from 'react'
import { useAppStore } from '../../store/useAppStore'
import { ScreenId } from '../../types'
import './TopBar.css'

const SCREEN_LABELS: Record<ScreenId, string> = {
  dashboard:    'Emuration',
  achievements: 'RetroAchievements',
  settings:     'Settings',
  gameDetails:  '',
  collections:  'Collections',
}

export function TopBar() {
  const selectedGame   = useAppStore(s => s.selectedGame)
  const discordConnected = useAppStore(s => s.discordConnected)
  const currentScreen  = useAppStore(s => s.currentScreen)
  const games          = useAppStore(s => s.games)

  const [time, setTime] = useState(new Date())
  const game = selectedGame()

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 10_000)
    return () => clearInterval(t)
  }, [])

  const timeStr = time.toLocaleTimeString('en-US', {
    hour: '2-digit', minute: '2-digit', hour12: true,
  })
  const dateStr = `${String(time.getMonth() + 1).padStart(2, '0')}/${String(time.getDate()).padStart(2, '0')}`

  const label = currentScreen === 'gameDetails' && game
    ? game.title
    : SCREEN_LABELS[currentScreen]

  const recentCount = games.filter(
    g => g.lastPlayed && Date.now() - g.lastPlayed < 86_400_000 * 3
  ).length

  return (
    <header className="topbar">
      {/* Left */}
      <div className="topbar-left">
        {recentCount > 0 && (
          <span className="topbar-notif">+{recentCount}</span>
        )}
        {/* Player avatar stack */}
        <div className="player-stack">
          <div className="player-dot" style={{ background: '#e84040' }} />
        </div>
        <div className="topbar-pill-sm">LT</div>
      </div>

      {/* Center — title pill */}
      <div className="topbar-center">
        <div className="topbar-title-pill">
          <span className="topbar-title">{label}</span>
        </div>
      </div>

      {/* Right */}
      <div className="topbar-right">
        <div className="topbar-pill-sm">RT</div>
        <ClockIcon />
        <span className="topbar-clock">{timeStr} | {dateStr}</span>
        <BatteryIcon />
        <div className="topbar-avatar">EM</div>
      </div>
    </header>
  )
}

function ClockIcon() {
  return (
    <svg className="topbar-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="10"/>
      <polyline points="12 6 12 12 16 14"/>
    </svg>
  )
}

function BatteryIcon() {
  return (
    <svg className="topbar-icon" width="22" height="13" viewBox="0 0 26 13" fill="none">
      <rect x="0.75" y="0.75" width="20.5" height="11.5" rx="2" stroke="currentColor" strokeWidth="1.5"/>
      <rect x="2.5" y="2.5" width="12" height="8" rx="1" fill="currentColor"/>
      <path d="M22.5 4.5v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  )
}
