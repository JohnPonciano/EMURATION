import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useAppStore } from '../../store/useAppStore'
import { Dashboard } from '../Dashboard/Dashboard'
import { AchievementsScreen } from '../Achievements/AchievementsScreen'
import { SettingsScreen } from '../Settings/SettingsScreen'
import './AppRouter.css'

const screenVariants = {
  enter: { opacity: 0, x: 60 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -60 },
}

export function AppRouter() {
  const currentScreen = useAppStore((s) => s.currentScreen)

  return (
    <div className="app-router">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentScreen}
          className="screen-wrapper"
          variants={screenVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.25, ease: 'easeInOut' }}
        >
          {currentScreen === 'dashboard' && <Dashboard />}
          {currentScreen === 'achievements' && <AchievementsScreen />}
          {currentScreen === 'settings' && <SettingsScreen />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
