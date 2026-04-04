import React, { useCallback, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useAppStore } from '../../store/useAppStore'
import { useGamepad } from '../../hooks/useGamepad'
import { GameTile } from './GameTile'
import './Dashboard.css'

const PAGE_SIZE = 12 // 4 cols x 3 rows

export function Dashboard() {
  const store = useAppStore()
  const { games, selectedIndex, currentPage, totalPages } = store

  const pageGames = games.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE)

  const handleConfirm = useCallback(() => {
    const game = store.selectedGame()
    if (game) {
      // Launch game via addon
      console.log('Launch:', game)
    }
  }, [])

  useGamepad(handleConfirm)

  // Keyboard fallback (dev + desktop users)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':    e.preventDefault(); store.moveUp();    break
        case 'ArrowDown':  e.preventDefault(); store.moveDown();  break
        case 'ArrowLeft':  e.preventDefault(); store.moveLeft();  break
        case 'ArrowRight': e.preventDefault(); store.moveRight(); break
        case 'Enter':      handleConfirm(); break
        case 'Tab':
          if (e.shiftKey) {
            e.preventDefault()
            store.toggleOverlay()
          }
          break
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
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.2, ease: 'easeInOut' }}
        >
          {pageGames.map((game, i) => (
            <GameTile
              key={game.id}
              game={game}
              focused={i === selectedIndex}
              onClick={() => {
                store.setSelected(i)
                handleConfirm()
              }}
            />
          ))}

          {/* Empty placeholders to keep grid shape */}
          {Array.from({ length: Math.max(0, PAGE_SIZE - pageGames.length) }).map((_, i) => (
            <div key={`empty-${i}`} className="tile-empty" />
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Page dots */}
      {totalPages() > 1 && (
        <div className="page-dots">
          {Array.from({ length: totalPages() }).map((_, i) => (
            <button
              key={i}
              className={`dot ${i === currentPage ? 'active' : ''}`}
              onClick={() => store.setPage(i)}
            />
          ))}
        </div>
      )}

      {/* Bottom hints */}
      <div className="bottom-hints">
        <div className="hint-left">
          <span className="hint"><span className="btn-icon btn-y">Y</span> Edit</span>
          <span className="hint"><span className="btn-icon btn-x">X</span> Details</span>
        </div>
        <div className="hint-right">
          <span className="hint"><span className="btn-icon btn-a">A</span> Select</span>
          <span className="hint"><span className="btn-icon btn-b">B</span> Menu</span>
        </div>
      </div>
    </div>
  )
}
