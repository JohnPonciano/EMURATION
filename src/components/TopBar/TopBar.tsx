import React, { useState, useEffect } from 'react'
import { useAppStore } from '../../store/useAppStore'
import { ScreenId } from '../../types'
import './TopBar.css'

const SCREEN_LABELS: Record<ScreenId, string> = {
  dashboard: 'Emuration',
  achievements: 'RetroAchievements',
  settings: 'Settings',
  gameDetails: '',
  collections: 'Collections',
}

const PLAYER_COLORS = ['#e84040', '#2196F3', '#4CAF50', '#FF9800']

export function TopBar() {
  const { selectedGame, discordConnected, currentScreen, games, favorites } = useAppStore()
  const [time, setTime] = useState(new Date())
  const game = selectedGame()

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const timeStr = time.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).replace(' ', '\u00A0') // non-breaking space

  const dateStr = `${String(time.getMonth() + 1).padStart(2, '0')}/${String(time.getDate()).padStart(2, '0')}`

  const screenLabel = currentScreen === 'gameDetails' && game
    ? game.title
    : SCREEN_LABELS[currentScreen]

  const newCount = games.filter(g => g.lastPlayed && Date.now() - g.lastPlayed < 86400000 * 3).length

  return (
    <div className="topbar">
      {/* Left */}
      <div className="topbar-left">
        {newCount > 0 && (
          <div className="topbar-notif">
            <span className="notif-count">+{newCount}</span>
          </div>
        )}
        <div className="player-avatars">
          {PLAYER_COLORS.slice(0, 1).map((color, i) => (
            <div key={i} className="player-avatar" style={{ background: color }} />
          ))}
        </div>
        <div className="topbar-btn-pill">LT</div>
      </div>

      {/* Center pill */}
      <div className="topbar-center">
        <div className="topbar-pill">
          <span className="topbar-title">{screenLabel}</span>
        </div>
      </div>

      {/* Right */}
      <div className="topbar-right">
        <div className="topbar-btn-pill">RT</div>
        <div className="topbar-clock-icon">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 6v6l4 2"/>
          </svg>
        </div>
        <div className="clock">
          <span className="clock-time">{timeStr}</span>
          <span className="clock-sep"> | </span>
          <span className="clock-date">{dateStr}</span>
        </div>
        <BatteryIcon />
        <div className="avatar-bubble">
          <span className="avatar-text">EM</span>
        </div>
      </div>
    </div>
  )
}

function BatteryIcon() {
  return (
    <svg className="battery-icon" width="24" height="14" viewBox="0 0 24 14" fill="none">
      <rect x="1" y="1" width="19" height="12" rx="2" stroke="currentColor" strokeWidth="1.5"/>
      <rect x="2.5" y="2.5" width="11" height="9" rx="1" fill="currentColor"/>
      <path d="M21 4.5v5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  )
}
