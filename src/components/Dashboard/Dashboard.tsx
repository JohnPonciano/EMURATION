import React, { useCallback, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useAppStore } from '../../store/useAppStore'
import { useGamepad } from '../../hooks/useGamepad'
import { GameTile } from './GameTile'
import { BottomBar } from '../BottomBar/BottomBar'
import { assignTileSizes, getTileSpan } from '../../utils/layoutEngine'
import { Game } from '../../types'
import './Dashboard.css'

export function Dashboard() {
  const store = useAppStore()
  const { selectedIndex, currentPage, navigateToScreen } = store
  const totalPages = store.totalPages()
  const rawGames = store.pageGames()

  // Assign tile sizes based on game metadata
  const games = assignTileSizes(rawGames)

  const handleConfirm = useCallback(() => {
    const game = store.selectedGame()
    if (!game) return
    if (game.systemTile && game.systemAction) {
      if (game.systemAction === 'achievements') navigateToScreen('achievements')
      else if (game.systemAction === 'settings') navigateToScreen('settings')
    } else {
      navigateToScreen('gameDetails')
    }
  }, [])

  useGamepad({
    onConfirm: handleConfirm,
    onLB: () => navigateToScreen('achievements'),
    onRB: () => navigateToScreen('settings'),
  })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':    e.preventDefault(); store.moveUp();    break
        case 'ArrowDown':  e.preventDefault(); store.moveDown();  break
        case 'ArrowLeft':  e.preventDefault(); store.moveLeft();  break
        case 'ArrowRight': e.preventDefault(); store.moveRight(); break
        case 'Enter':      handleConfirm(); break
        case 'PageUp':     store.prevPage(); break
        case 'PageDown':   store.nextPage(); break
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleConfirm])

  return (
    <div className="dashboard">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentPage}
          className="game-grid"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.22, ease: 'easeInOut' }}
        >
          {games.map((game, i) => {
            const size = game.tileSize ?? 'normal'
            const { col: colSpan, row: rowSpan } = getTileSpan(size)
            return (
              <GameTile
                key={game.id}
                game={game}
                focused={i === selectedIndex}
                onClick={() => {
                  store.setSelected(i)
                  handleConfirm()
                }}
                style={{
                  gridColumn: `span ${colSpan}`,
                  gridRow: `span ${rowSpan}`,
                }}
              />
            )
          })}
        </motion.div>
      </AnimatePresence>

      <BottomBar
        leftHints={[
          { btn: 'Y', label: 'Edit' },
          { btn: 'MINUS', label: 'Details' },
        ]}
        rightHints={[
          { btn: 'A', label: 'Select' },
          { btn: 'PLUS', label: 'Menu' },
        ]}
        totalPages={totalPages}
        currentPage={currentPage}
        onDotClick={store.setPage}
      />
    </div>
  )
}
