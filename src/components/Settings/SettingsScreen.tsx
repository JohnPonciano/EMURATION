import React, { useCallback, useEffect, useState } from 'react'
import { useAppStore } from '../../store/useAppStore'
import { useSettingsStore } from '../../store/useSettingsStore'
import { useGamepad } from '../../hooks/useGamepad'
import { BottomBar } from '../BottomBar/BottomBar'
import './SettingsScreen.css'

interface Category {
  id: string
  label: string
  icon: React.ReactNode
}

const CATEGORIES: Category[] = [
  { id: 'library',    label: 'Game Library',     icon: '🎮' },
  { id: 'emulators',  label: 'Emulators',         icon: '⚙️' },
  { id: 'achievements', label: 'RetroAchievements', icon: '🏆' },
  { id: 'display',    label: 'Display & Theme',   icon: '🖥️' },
  { id: 'about',      label: 'About',             icon: 'ℹ️' },
]

const THEMES = ['default', 'dark', 'oled']

export function SettingsScreen() {
  const appStore = useAppStore()
  const settingsStore = useSettingsStore()
  const { settings, selectedCategory, setSelectedCategory } = settingsStore
  const [addDirLoading, setAddDirLoading] = useState(false)

  const handleBack = useCallback(() => {
    appStore.navigateToScreen('dashboard')
  }, [])

  useGamepad({
    onBack: handleBack,
    onLB: () => appStore.navigateToScreen('achievements'),
    onRB: () => appStore.navigateToScreen('dashboard'),
  })

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':   e.preventDefault(); setSelectedCategory(Math.max(0, selectedCategory - 1)); break
        case 'ArrowDown': e.preventDefault(); setSelectedCategory(Math.min(CATEGORIES.length - 1, selectedCategory + 1)); break
        case 'Escape':    handleBack(); break
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedCategory, handleBack])

  const activeCategory = CATEGORIES[selectedCategory]

  const addDirectory = async () => {
    if (!(window as any).emuration) return
    setAddDirLoading(true)
    const dir = await (window as any).emuration.settings.pickDirectory()
    if (dir) settingsStore.addRomDirectory(dir)
    setAddDirLoading(false)
  }

  return (
    <div className="settings-screen">
      <div className="settings-body">
      {/* Category sidebar */}
      <div className="settings-sidebar">
        {CATEGORIES.map((cat, i) => (
          <button
            key={cat.id}
            className={`settings-cat-btn ${i === selectedCategory ? 'active' : ''}`}
            onClick={() => setSelectedCategory(i)}
          >
            <span className="cat-icon">{cat.icon}</span>
            <span className="cat-label">{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Content panel */}
      <div className="settings-content">
        {activeCategory.id === 'library' && (
          <LibrarySettings
            directories={settings.romDirectories}
            onAdd={addDirectory}
            loading={addDirLoading}
            onRemove={settingsStore.removeRomDirectory}
          />
        )}
        {activeCategory.id === 'emulators' && (
          <EmulatorsSettings emulators={settings.emulators} />
        )}
        {activeCategory.id === 'achievements' && (
          <AchievementsSettings ra={settings.retroAchievements} onChange={(ra) =>
            settingsStore.updateSettings({ retroAchievements: ra })
          }/>
        )}
        {activeCategory.id === 'display' && (
          <DisplaySettings
            themeId={settings.themeId}
            animations={settings.display.animations}
            onThemeChange={settingsStore.setTheme}
            onAnimationsChange={(v) => settingsStore.updateSettings({ display: { ...settings.display, animations: v } })}
          />
        )}
        {activeCategory.id === 'about' && <AboutSection />}
      </div>
      </div>

      <BottomBar
        leftHints={[{ btn: 'B', label: 'Back' }]}
        rightHints={[{ btn: 'A', label: 'Confirm' }]}
      />
    </div>
  )
}

function SettingRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="setting-row">
      <span className="setting-label">{label}</span>
      <div className="setting-control">{children}</div>
    </div>
  )
}

function SectionTitle({ children }: { children: string }) {
  return <h2 className="section-title">{children}</h2>
}

function LibrarySettings({ directories, onAdd, loading, onRemove }: {
  directories: string[]
  onAdd: () => void
  loading: boolean
  onRemove: (dir: string) => void
}) {
  return (
    <div className="settings-panel">
      <SectionTitle>Game Library</SectionTitle>
      <p className="section-desc">Add directories to scan for ROM files and native games.</p>
      <div className="dir-list">
        {directories.length === 0 && (
          <div className="dir-empty">No directories configured</div>
        )}
        {directories.map(dir => (
          <div key={dir} className="dir-item">
            <span className="dir-path">{dir}</span>
            <button className="dir-remove" onClick={() => onRemove(dir)}>✕</button>
          </div>
        ))}
      </div>
      <button className="settings-btn primary" onClick={onAdd} disabled={loading}>
        {loading ? 'Selecting...' : '+ Add Directory'}
      </button>
    </div>
  )
}

function EmulatorsSettings({ emulators }: { emulators: any[] }) {
  return (
    <div className="settings-panel">
      <SectionTitle>Emulators</SectionTitle>
      <p className="section-desc">Configure emulators for each platform. Auto-detection will find installed emulators.</p>
      {emulators.length === 0 ? (
        <div className="dir-empty">No emulators configured. Auto-detect will scan common locations.</div>
      ) : (
        emulators.map(e => (
          <div key={e.id} className="dir-item">
            <span className="dir-path">{e.name}: {e.execPath}</span>
          </div>
        ))
      )}
      <button className="settings-btn" onClick={() => {
        if ((window as any).emuration) {
          (window as any).emuration.emulator.detect()
        }
      }}>
        Auto-Detect Emulators
      </button>
    </div>
  )
}

function AchievementsSettings({ ra, onChange }: { ra: any; onChange: (v: any) => void }) {
  return (
    <div className="settings-panel">
      <SectionTitle>RetroAchievements</SectionTitle>
      <p className="section-desc">Connect to retroachievements.org to track your progress.</p>
      <SettingRow label="Enable">
        <ToggleSwitch value={ra.enabled} onChange={(v) => onChange({ ...ra, enabled: v })} />
      </SettingRow>
      <SettingRow label="Username">
        <span className="setting-value">{ra.username || '(not set)'}</span>
      </SettingRow>
      <SettingRow label="API Key">
        <span className="setting-value">{ra.apiKey ? '••••••••' : '(not set)'}</span>
      </SettingRow>
    </div>
  )
}

function DisplaySettings({ themeId, animations, onThemeChange, onAnimationsChange }: {
  themeId: string
  animations: boolean
  onThemeChange: (id: string) => void
  onAnimationsChange: (v: boolean) => void
}) {
  return (
    <div className="settings-panel">
      <SectionTitle>Display & Theme</SectionTitle>
      <SettingRow label="Theme">
        <div className="theme-selector">
          {THEMES.map(t => (
            <button
              key={t}
              className={`theme-btn ${t === themeId ? 'active' : ''}`}
              onClick={() => onThemeChange(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </SettingRow>
      <SettingRow label="Animations">
        <ToggleSwitch value={animations} onChange={onAnimationsChange} />
      </SettingRow>
      <SettingRow label="Resolution">
        <span className="setting-value">1280 × 800 (Steam Deck native)</span>
      </SettingRow>
    </div>
  )
}

function AboutSection() {
  return (
    <div className="settings-panel">
      <SectionTitle>About Emuration</SectionTitle>
      <div className="about-content">
        <div className="about-logo">EMURATION</div>
        <p className="about-version">Version 0.1.0</p>
        <p className="about-desc">
          A modern game &amp; emulation frontend for Linux desktop and Steam Deck.
          Inspired by console dashboards, built for gamepad-first navigation.
        </p>
        <div className="about-tech">
          Built with Electron · React · TypeScript · Framer Motion
        </div>
      </div>
    </div>
  )
}

function ToggleSwitch({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      className={`toggle-switch ${value ? 'on' : ''}`}
      onClick={() => onChange(!value)}
    >
      <div className="toggle-knob" />
    </button>
  )
}
