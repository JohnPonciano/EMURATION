import React from 'react'
import { motion } from 'framer-motion'
import { Game, TileSize } from '../../types'
import { getGameBadge } from '../../utils/layoutEngine'
import './GameTile.css'

const PLATFORM_COLORS: Record<string, string> = {
  NES:       '#e60012',
  SNES:      '#7b35a9',
  GBA:       '#8b1e3f',
  GB:        '#2e6d2e',
  GBC:       '#2e6d2e',
  N64:       '#00b200',
  NDS:       '#d4000f',
  '3DS':     '#cc2200',
  PS1:       '#00439c',
  PS2:       '#00439c',
  PSP:       '#004a99',
  GC:        '#5a3ea0',
  WII:       '#009ac7',
  WIIU:      '#009ac7',
  SWITCH:    '#e60012',
  GENESIS:   '#1a1aff',
  SATURN:    '#4040cc',
  DREAMCAST: '#e0552b',
  NATIVE:    '#333',
}

const SYSTEM_ICON_MAP: Record<string, React.ReactNode> = {
  settings: (
    <svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 15.5A3.5 3.5 0 018.5 12 3.5 3.5 0 0112 8.5a3.5 3.5 0 013.5 3.5 3.5 3.5 0 01-3.5 3.5m7.43-2.92c.04-.34.07-.68.07-1.08s-.03-.73-.07-1.08l2.34-1.82c.2-.16.26-.46.13-.7l-2.22-3.84c-.13-.24-.4-.32-.65-.24l-2.76 1.1c-.57-.44-1.18-.8-1.86-1.07L14.5 2.42A.55.55 0 0014 2h-4c-.27 0-.5.18-.55.44l-.42 2.94c-.68.27-1.29.63-1.86 1.07l-2.76-1.1c-.26-.1-.52 0-.65.24L1.54 9.43c-.14.24-.08.54.13.7l2.34 1.82c-.04.35-.07.69-.07 1.08s.03.73.07 1.08L1.67 15.93c-.2.16-.26.46-.13.7l2.22 3.84c.13.24.4.32.65.24l2.76-1.1c.57.44 1.18.8 1.86 1.07l.42 2.94c.05.26.28.44.55.44h4c.27 0 .5-.18.55-.44l.42-2.94c.68-.27 1.29-.63 1.86-1.07l2.76 1.1c.26.1.52 0 .65-.24l2.22-3.84c.14-.24.08-.54-.13-.7l-2.34-1.82z"/>
    </svg>
  ),
  achievements: (
    <svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor">
      <path d="M5 3v8c0 3.31 2.69 6 6 6s6-2.69 6-6V3H5zm6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM3 21v-2h7v2H3zm11 0v-2h7v2h-7z"/>
    </svg>
  ),
  profiles: (
    <svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor">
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
  const color = PLATFORM_COLORS[game.platform] ?? '#444'
  const badge = getGameBadge(game)
  const tileSize = game.tileSize ?? 'normal'

  return (
    <motion.div
      className={`game-tile tile-${tileSize} ${focused ? 'focused' : ''}`}
      style={style}
      onClick={onClick}
      animate={{
        scale: focused ? 1.04 : 1,
        y: focused ? -3 : 0,
      }}
      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
      tabIndex={-1}
    >
      <div className="tile-cover" style={{ background: game.coverPath ? undefined : color }}>
        {game.systemTile ? (
          <SystemTileContent game={game} />
        ) : game.coverPath ? (
          <img src={game.coverPath} alt={game.title} draggable={false} />
        ) : (
          <PlaceholderContent game={game} />
        )}

        {/* Focus glow border */}
        {focused && <div className="tile-focus-ring" />}

        {/* Contextual badge */}
        {badge && (
          <div className={`tile-badge tile-badge-${badge.type}`}>
            {badge.type === 'jumpback' && (
              <span className="badge-btn-a">A</span>
            )}
            {badge.text}
          </div>
        )}

        {/* Favorite indicator */}
        {game.favorite && (
          <div className="tile-favorite">♥</div>
        )}
      </div>
    </motion.div>
  )
}

function PlaceholderContent({ game }: { game: Game }) {
  return (
    <div className="tile-placeholder">
      <span className="tile-platform">{game.platform}</span>
      <span className="tile-name">{game.title}</span>
    </div>
  )
}

function SystemTileContent({ game }: { game: Game }) {
  const icon = game.systemAction ? SYSTEM_ICON_MAP[game.systemAction] : null
  return (
    <div className="tile-system">
      {icon && <div className="system-icon">{icon}</div>}
      <span className="system-label">{game.title}</span>
    </div>
  )
}
