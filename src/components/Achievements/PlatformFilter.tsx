import React from 'react'
import { Platform } from '../../types'
import './PlatformFilter.css'

interface Props {
  selected: Platform | null
  onSelect: (platform: Platform | null) => void
}

const PLATFORMS: Array<{ id: Platform | null; label: string; icon: React.ReactNode }> = [
  { id: null,      label: 'All',     icon: <GridIcon /> },
  { id: 'NES',     label: 'NES',     icon: <NESIcon /> },
  { id: 'SNES',    label: 'SNES',    icon: <SNESIcon /> },
  { id: 'N64',     label: 'N64',     icon: <N64Icon /> },
  { id: 'GBA',     label: 'GBA',     icon: <GBAIcon /> },
  { id: 'NDS',     label: 'DS',      icon: <NDSIcon /> },
  { id: 'PS1',     label: 'PS1',     icon: <PSIcon /> },
  { id: 'PS2',     label: 'PS2',     icon: <PSIcon /> },
  { id: 'PSP',     label: 'PSP',     icon: <PSPIcon /> },
  { id: 'SWITCH',  label: 'Switch',  icon: <SwitchIcon /> },
  { id: 'WII',     label: 'Wii',     icon: <WiiIcon /> },
  { id: 'GC',      label: 'GCN',     icon: <GCIcon /> },
  { id: 'GENESIS', label: 'Genesis', icon: <GenesisIcon /> },
]

export function PlatformFilter({ selected, onSelect }: Props) {
  return (
    <div className="platform-filter">
      {PLATFORMS.map((p) => (
        <button
          key={String(p.id)}
          className={`pf-btn ${selected === p.id ? 'active' : ''}`}
          onClick={() => onSelect(p.id as Platform | null)}
        >
          <span className="pf-icon">{p.icon}</span>
          <span className="pf-label">{p.label}</span>
        </button>
      ))}
    </div>
  )
}

// Minimal SVG icons for each platform
function GridIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h8v8h-8v-8z"/>
    </svg>
  )
}
function NESIcon()     { return <PlatformText>NES</PlatformText> }
function SNESIcon()    { return <PlatformText>SFC</PlatformText> }
function N64Icon()     { return <PlatformText>N64</PlatformText> }
function GBAIcon()     { return <PlatformText>GBA</PlatformText> }
function NDSIcon()     { return <PlatformText>NDS</PlatformText> }
function PSIcon()      { return <PlayStationIcon /> }
function PSPIcon()     { return <PlatformText>PSP</PlatformText> }
function SwitchIcon()  { return <NintendoSwitchIcon /> }
function WiiIcon()     { return <PlatformText>Wii</PlatformText> }
function GCIcon()      { return <PlatformText>GCN</PlatformText> }
function GenesisIcon() { return <PlatformText>GEN</PlatformText> }

function PlatformText({ children }: { children: string }) {
  return <span style={{ fontSize: '9px', fontWeight: 800, letterSpacing: '0.5px' }}>{children}</span>
}

function PlayStationIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M8.985 2.596v17.548l3.915 1.261V6.688c0-.69.304-1.151.794-.996.636.198.76.893.76 1.582v5.315c2.656 1.417 4.641-.145 4.641-3.7 0-3.64-1.395-5.391-4.84-6.513-1.329-.42-3.505-.906-5.27-.78zm-2.656 15.876c-2.145-.618-2.5-1.907-1.525-2.631.904-.666 2.444-1.168 2.444-1.168l.025 2.095s-1.53.513-1.49.824c.037.275.599.437 1.207.618l-.66.262zm9.854-1.71c-1.28.453-2.594.375-3.545-.027v-1.984c.96.461 2.272.645 3.545.216 1.258-.423 1.259-1.14.025-1.576-1.24-.438-2.79-.42-3.571-.138v-1.917c2.39-.48 5.296.071 5.296 2.453 0 1.432-.744 2.497-1.75 2.973z"/>
    </svg>
  )
}

function NintendoSwitchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M14.176 24h3.674A6.15 6.15 0 0024 17.851V6.149A6.15 6.15 0 0017.85 0h-3.674v24zM19.5 12a1.5 1.5 0 11-3.001-.001A1.5 1.5 0 0119.5 12zM0 17.851A6.15 6.15 0 006.15 24H9.5l.003-7.5H6.75a2.25 2.25 0 110-4.5h2.754L9.5 0H6.149A6.15 6.15 0 000 6.149v11.702z"/>
    </svg>
  )
}
