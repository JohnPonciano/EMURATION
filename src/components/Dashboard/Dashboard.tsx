import React, { useCallback, useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useAppStore } from '../../store/useAppStore'
import { useGamepad } from '../../hooks/useGamepad'
import { useTouch } from '../../hooks/useTouch'
import { GameTile } from './GameTile'
import { BottomBar } from '../BottomBar/BottomBar'
import { packGrid, assignTileSizes } from '../../utils/layoutEngine'
import { Game } from '../../types'
import './Dashboard.css'

const GRID_COLS = 6
const GRID_ROWS = 3
// Max tiles per page = 6×3 = 18 cells; large tile uses 4, wide=2, normal=1
const MAX_CELLS_PER_PAGE = GRID_COLS * GRID_ROWS

export function Dashboard() {
  const store = useAppStore()
  const { currentPage, navigateToScreen } = store
  const totalPages = store.totalPages()
  const gridRef = useRef<HTMLDivElement>(null)

  // Full game list with sizes assigned
  const allGames = assignTileSizes(store.games)

  // Paginate by packing pages
  const pages = buildPages(allGames, GRID_COLS, GRID_ROWS)
  const currentPlacements = pages[currentPage] ?? []

  // Map selected index → placement index
  const selectedIndex = store.selectedIndex
  const focused = currentPlacements[selectedIndex] ?? null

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

  useTouch(gridRef, {
    onSwipeLeft:  store.nextPage,
    onSwipeRight: store.prevPage,
  })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':    e.preventDefault(); store.moveUp();    break
        case 'ArrowDown':  e.preventDefault(); store.moveDown();  break
        case 'ArrowLeft':  e.preventDefault(); store.moveLeft();  break
        case 'ArrowRight': e.preventDefault(); store.moveRight(); break
        case 'Enter':      handleConfirm();    break
        case 'PageUp':     store.prevPage();   break
        case 'PageDown':   store.nextPage();   break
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
          ref={gridRef}
          className="game-grid"
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -60 }}
          transition={{ duration: 0.22, ease: 'easeInOut' }}
        >
          {currentPlacements.map((placement, i) => (
            <GameTile
              key={placement.game.id}
              game={placement.game}
              focused={i === selectedIndex}
              onClick={() => {
                store.setSelected(i)
                handleConfirm()
              }}
              style={{
                gridColumn: `${placement.col} / span ${placement.colSpan}`,
                gridRow:    `${placement.row} / span ${placement.rowSpan}`,
              }}
            />
          ))}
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
        totalPages={pages.length}
        currentPage={currentPage}
        onDotClick={store.setPage}
      />
    </div>
  )
}

// ── Pagination ────────────────────────────────────────────────────────────────
function buildPages(games: Game[], cols: number, rows: number) {
  const pages = []
  let remaining = [...games]

  while (remaining.length > 0) {
    const placements = packGrid(remaining, cols, rows)
    if (placements.length === 0) break
    pages.push(placements)
    const placed = new Set(placements.map(p => p.game.id))
    remaining = remaining.filter(g => !placed.has(g.id))
  }

  return pages
}
