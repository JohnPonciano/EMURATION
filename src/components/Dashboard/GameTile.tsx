import React from 'react'
import { motion } from 'framer-motion'
import { Game } from '../../types'
import { getGameBadge } from '../../utils/layoutEngine'
import './GameTile.css'

// Platform-specific gradient pairs [top-left, bottom-right]
const PLATFORM_GRADIENTS: Record<string, [string, string]> = {
  NES:       ['#c0392b', '#7b1a11'],
  SNES:      ['#6c3483', '#4a235a'],
  GBA:       ['#943126', '#5d1f1a'],
  GB:        ['#1e8449', '#0b5329'],
  GBC:       ['#1a9e45', '#0e5c28'],
  N64:       ['#196f3d', '#0e4024'],
  NDS:       ['#c0392b', '#922b21'],
  '3DS':     ['#e74c3c', '#c0392b'],
  GC:        ['#5b2c8d', '#3b1f5e'],
  WII:       ['#aab7b8', '#717d7e'],
  WIIU:      ['#2471a3', '#154360'],
  SWITCH:    ['#e74c3c', '#922b21'],
  PS1:       ['#1a5276', '#0e2f44'],
  PS2:       ['#154360', '#0a2134'],
  PSP:       ['#1b4f72', '#0d2b3e'],
  GENESIS:   ['#1a237e', '#0d1257'],
  SATURN:    ['#6a1b9a', '#380963'],
  DREAMCAST: ['#e65100', '#bf360c'],
  NATIVE:    ['#212f3c', '#17202a'],
}

// Platform decorative mark shown on placeholder tiles
const PLATFORM_MARKS: Record<string, string> = {
  NES: 'NES', SNES: 'SFC', GBA: 'GBA', GB: 'GB', GBC: 'GBC',
  N64: '64', NDS: 'NDS', '3DS': '3DS', GC: 'GCN', WII: 'Wii',
  WIIU: 'Wii U', SWITCH: 'NSW', PS1: 'PS', PS2: 'PS2', PSP: 'PSP',
  GENESIS: 'GEN', SATURN: 'SAT', DREAMCAST: 'DC', NATIVE: 'PC',
}

// System action icons (SVG paths)
const SYSTEM_ICONS: Record<string, React.ReactNode> = {
  settings: (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="rgba(255,255,255,0.9)">
      <path d="M12 15.5A3.5 3.5 0 018.5 12 3.5 3.5 0 0112 8.5a3.5 3.5 0 013.5 3.5 3.5 3.5 0 01-3.5 3.5m7.43-2.92c.04-.34.07-.68.07-1.08s-.03-.73-.07-1.08l2.34-1.82c.21-.16.26-.46.13-.7l-2.22-3.84c-.13-.24-.4-.32-.65-.24l-2.76 1.1c-.57-.44-1.18-.8-1.86-1.07l-.42-2.94A.55.55 0 0014 2h-4a.55.55 0 00-.55.44l-.42 2.94c-.68.27-1.29.63-1.86 1.07l-2.76-1.1c-.25-.1-.52 0-.65.24L1.54 9.43c-.14.24-.08.54.13.7l2.34 1.82c-.04.35-.07.69-.07 1.08s.03.73.07 1.08L1.67 15.93c-.21.16-.26.46-.13.7l2.22 3.84c.13.24.4.32.65.24l2.76-1.1c.57.44 1.18.8 1.86 1.07l.42 2.94c.05.26.28.44.55.44h4c.27 0 .5-.18.55-.44l.42-2.94c.68-.27 1.29-.63 1.86-1.07l2.76 1.1c.25.1.52 0 .65-.24l2.22-3.84c.14-.24.08-.54-.13-.7l-2.34-1.82z"/>
    </svg>
  ),
  achievements: (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="rgba(255,255,255,0.9)">
      <path d="M5 3v8c0 3.31 2.69 6 6 6s6-2.69 6-6V3H5zm6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM3 21v-2h7v2H3zm11 0v-2h7v2h-7z"/>
    </svg>
  ),
  profiles: (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="rgba(255,255,255,0.9)">
      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
    </svg>
  ),
}

interface Props {
  game: Game
  focused: boolean
  onClick: () => void
  style?: React.CSSProperties
}

export function GameTile({ game, focused, onClick, style }: Props) {
  const badge = getGameBadge(game)
  const isWide  = game.tileSize === 'wide'
  const isLarge = game.tileSize === 'large'
  const isTall  = game.tileSize === 'tall'

  return (
    <motion.div
      className={`game-tile ${focused ? 'focused' : ''} tile-${game.tileSize ?? 'normal'}`}
      style={style}
      onClick={onClick}
      animate={{ scale: focused ? 1.03 : 1, y: focused ? -2 : 0 }}
      transition={{ type: 'spring', stiffness: 500, damping: 32 }}
    >
      <div className="tile-inner">
        {/* Cover or placeholder */}
        {game.coverPath ? (
          <img className="tile-img" src={game.coverPath} alt={game.title} draggable={false} />
        ) : game.systemTile ? (
          <SystemContent game={game} />
        ) : (
          <PlaceholderArt game={game} isWide={isWide} isLarge={isLarge} />
        )}

        {/* Focus highlight ring */}
        {focused && <div className="tile-focus-ring" />}

        {/* Badge */}
        {badge && !game.systemTile && (
          <div className={`tile-badge tile-badge--${badge.type}`}>
            {badge.type === 'jumpback' && <span className="badge-a">A</span>}
            <span>{badge.text}</span>
          </div>
        )}

        {/* Favorite */}
        {game.favorite && <div className="tile-heart">♥</div>}
      </div>
    </motion.div>
  )
}

// ── Placeholder art ───────────────────────────────────────────────────────────
function PlaceholderArt({ game, isWide, isLarge }: { game: Game; isWide: boolean; isLarge: boolean }) {
  const [g1, g2] = PLATFORM_GRADIENTS[game.platform] ?? ['#2c3e50', '#1a252f']
  const mark = PLATFORM_MARKS[game.platform] ?? game.platform

  return (
    <div
      className="tile-art"
      style={{ background: `linear-gradient(145deg, ${g1} 0%, ${g2} 100%)` }}
    >
      {/* Decorative circles */}
      <div className="art-circle art-circle-1" />
      <div className="art-circle art-circle-2" />

      {/* Platform badge top-right */}
      <div className="art-platform">{mark}</div>

      {/* Game title */}
      <div className="art-content">
        <div className={`art-title ${isLarge ? 'art-title--lg' : isWide ? 'art-title--md' : ''}`}>
          {game.title}
        </div>
      </div>
    </div>
  )
}

// ── System tile ───────────────────────────────────────────────────────────────
function SystemContent({ game }: { game: Game }) {
  const icon = game.systemAction ? SYSTEM_ICONS[game.systemAction] : null
  return (
    <div className="tile-system">
      <div className="art-circle art-circle-1" style={{ opacity: 0.08 }} />
      {icon}
      <span className="system-label">{game.title}</span>
    </div>
  )
}
