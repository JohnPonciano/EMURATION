import React from 'react'
import { motion } from 'framer-motion'
import { Game } from '../../types'
import './GameTile.css'

const PLATFORM_COLORS: Record<string, string> = {
  NES: '#e60012',
  SNES: '#7b35a9',
  GBA: '#8b1e3f',
  GB: '#2e6d2e',
  GBC: '#2e6d2e',
  N64: '#00b200',
  PS1: '#003087',
  GENESIS: '#1a1aff',
}

interface Props {
  game: Game
  focused: boolean
  onClick: () => void
}

export function GameTile({ game, focused, onClick }: Props) {
  const color = PLATFORM_COLORS[game.platform] ?? '#333'

  return (
    <motion.div
      className={`game-tile ${focused ? 'focused' : ''}`}
      onClick={onClick}
      animate={{
        scale: focused ? 1.08 : 1,
        y: focused ? -4 : 0,
      }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      tabIndex={-1}
    >
      <div className="tile-cover" style={{ background: game.coverPath ? undefined : color }}>
        {game.coverPath ? (
          <img src={game.coverPath} alt={game.title} draggable={false} />
        ) : (
          <div className="tile-placeholder">
            <span className="tile-platform">{game.platform}</span>
            <span className="tile-name">{game.title}</span>
          </div>
        )}
      </div>

      {focused && (
        <motion.div
          className="tile-glow"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{ boxShadow: `0 0 24px 6px ${color}66` }}
        />
      )}

      {game.lastPlayed && Date.now() - game.lastPlayed < 86400000 * 3 && (
        <div className="tile-badge">Recent</div>
      )}
    </motion.div>
  )
}
