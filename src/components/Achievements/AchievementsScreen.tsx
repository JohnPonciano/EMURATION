import React, { useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAchievementsStore } from '../../store/useAchievementsStore'
import { useAppStore } from '../../store/useAppStore'
import { useGamepad } from '../../hooks/useGamepad'
import { AchievementCard } from './AchievementCard'
import { PlatformFilter } from './PlatformFilter'
import { BottomBar } from '../BottomBar/BottomBar'
import { Platform } from '../../types'
import './AchievementsScreen.css'

const CARDS_PER_PAGE = 4
type FilterTab = 'platform' | 'recent' | 'completion'

const FILTER_TABS: Array<{ id: FilterTab; label: string }> = [
  { id: 'platform',   label: 'By Platform' },
  { id: 'recent',     label: 'Recently Earned' },
  { id: 'completion', label: 'Completion' },
]

export function AchievementsScreen() {
  const store = useAchievementsStore()
  const appStore = useAppStore()

  const filtered = store.filteredGames()
  const totalPages = store.totalPages()
  const pageGames = filtered.slice(store.currentPage * CARDS_PER_PAGE, (store.currentPage + 1) * CARDS_PER_PAGE)

  const handleBack = useCallback(() => {
    appStore.navigateToScreen('dashboard')
  }, [])

  useGamepad({
    onBack: handleBack,
    onLB: () => appStore.navigateToScreen('dashboard'),
    onRB: () => appStore.navigateToScreen('settings'),
    onEdit: () => {/* Y = Profile */},
    onDetails: () => store.toggleViewMode(),
  })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':    e.preventDefault(); store.moveUp();    break
        case 'ArrowDown':  e.preventDefault(); store.moveDown();  break
        case 'ArrowLeft':  e.preventDefault(); store.moveLeft();  break
        case 'ArrowRight': e.preventDefault(); store.moveRight(); break
        case 'Escape':     handleBack(); break
        case 'PageUp':     store.prevPage(); break
        case 'PageDown':   store.nextPage(); break
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [handleBack])

  return (
    <div className="achievements-screen">
      {/* Sub-header */}
      <div className="ach-header">
        <div className="ach-header-left">
          {store.user ? (
            <div className="ach-user-pill">
              <div className="ach-user-avatar" />
              <span className="ach-username">{store.user.username}</span>
              <span className="ach-trophy">🏆</span>
              <span className="ach-points">{store.user.totalPoints}</span>
            </div>
          ) : (
            <div className="ach-user-pill ach-user-demo">
              <span className="ach-username">iShade</span>
              <span className="ach-trophy">🏆</span>
              <span className="ach-points">892</span>
            </div>
          )}
        </div>

        <div className="ach-filter-tabs">
          {FILTER_TABS.map(tab => (
            <button
              key={tab.id}
              className={`filter-tab ${store.activeFilter === tab.id ? 'active' : ''}`}
              onClick={() => store.setFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="ach-header-right">
          <button
            className={`view-toggle ${store.viewMode === 'grid' ? 'active' : ''}`}
            onClick={store.toggleViewMode}
          >
            <GridIcon />
          </button>
          <button
            className={`view-toggle ${store.viewMode === 'list' ? 'active' : ''}`}
            onClick={store.toggleViewMode}
          >
            <ListIcon />
          </button>
        </div>
      </div>

      {/* Card grid with side arrows */}
      <div className="ach-content">
        <button
          className="ach-arrow ach-arrow-left"
          onClick={store.prevPage}
          disabled={store.currentPage === 0}
        >
          ‹
        </button>

        <motion.div
          key={store.currentPage}
          className={`ach-grid ${store.viewMode}`}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.2 }}
        >
          {pageGames.length > 0 ? (
            pageGames.map((game, i) => (
              <AchievementCard
                key={game.gameId}
                data={game}
                focused={i === store.selectedIndex}
                onClick={() => store.setSelected(i)}
              />
            ))
          ) : (
            <div className="ach-empty">
              <span>No achievements found</span>
              <p>Set up RetroAchievements in Settings to track your progress.</p>
            </div>
          )}

          {/* Fill empty slots to keep grid shape */}
          {pageGames.length > 0 && pageGames.length < CARDS_PER_PAGE && (
            Array.from({ length: CARDS_PER_PAGE - pageGames.length }).map((_, i) => (
              <div key={`empty-${i}`} className="ach-card-empty" />
            ))
          )}
        </motion.div>

        <button
          className="ach-arrow ach-arrow-right"
          onClick={store.nextPage}
          disabled={store.currentPage >= totalPages - 1}
        >
          ›
        </button>
      </div>

      <BottomBar
        leftHints={[
          { btn: 'Y', label: 'Profile' },
          { btn: 'MINUS', label: 'Layout' },
        ]}
        rightHints={[
          { btn: 'A', label: 'Select' },
          { btn: 'PLUS', label: 'Menu' },
        ]}
        centerContent={
          <PlatformFilter
            selected={store.activePlatform}
            onSelect={(p) => store.setPlatform(p)}
          />
        }
      />
    </div>
  )
}

function GridIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h8v8h-8v-8z"/>
    </svg>
  )
}

function ListIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M3 4h18v2H3V4zm0 7h18v2H3v-2zm0 7h18v2H3v-2z"/>
    </svg>
  )
}
