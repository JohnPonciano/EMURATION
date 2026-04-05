let _isSteamDeck: boolean | null = null
let _isLowPower = false

export async function detectSteamDeck(): Promise<boolean> {
  if (_isSteamDeck !== null) return _isSteamDeck
  try {
    if ((window as any).emuration?.system?.isSteamDeck) {
      _isSteamDeck = !!(await (window as any).emuration.system.isSteamDeck())
    } else {
      // Heuristic: 1280x800 screen
      _isSteamDeck = window.innerWidth === 1280 && window.innerHeight === 800
    }
  } catch {
    _isSteamDeck = false
  }
  return _isSteamDeck
}

export function isSteamDeck(): boolean {
  return _isSteamDeck ?? false
}

/**
 * Register power-aware callbacks.
 * On suspend: reduce rendering complexity.
 * On resume: restore full quality.
 */
export function setupPowerMonitor(onSuspend: () => void, onResume: () => void): () => void {
  const api = (window as any).emuration?.system
  if (!api) return () => {}

  api.onSuspend(onSuspend)
  api.onResume(onResume)

  // Also listen to page visibility
  const handleVisibility = () => {
    if (document.hidden) onSuspend()
    else onResume()
  }
  document.addEventListener('visibilitychange', handleVisibility)

  return () => {
    document.removeEventListener('visibilitychange', handleVisibility)
  }
}

/**
 * Apply Steam Deck-specific optimizations.
 * Reduces CSS animation complexity by adding a class to <html>.
 */
export function applyDeckOptimizations(reducedMotion: boolean) {
  if (reducedMotion) {
    document.documentElement.classList.add('reduced-motion')
  } else {
    document.documentElement.classList.remove('reduced-motion')
  }
}
