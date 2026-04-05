import defaultTheme from '../themes/default.json'
import darkTheme from '../themes/dark.json'
import oledTheme from '../themes/oled.json'

interface ThemeData {
  id: string
  name: string
  author?: string
  colors: Record<string, string>
}

const BUNDLED_THEMES: Record<string, ThemeData> = {
  default: defaultTheme,
  dark:    darkTheme,
  oled:    oledTheme,
}

let currentThemeId = 'default'

export function applyTheme(themeId: string): void {
  const theme = BUNDLED_THEMES[themeId]
  if (!theme) {
    console.warn(`Theme "${themeId}" not found, using default`)
    applyTheme('default')
    return
  }

  const root = document.documentElement
  for (const [varName, value] of Object.entries(theme.colors)) {
    root.style.setProperty(varName, value)
  }

  // Update body background
  if (themeId === 'dark') {
    document.body.style.background = 'linear-gradient(155deg, #131520 0%, #1a1d28 40%, #131520 100%)'
  } else if (themeId === 'oled') {
    document.body.style.background = '#000000'
  } else {
    document.body.style.background = 'linear-gradient(155deg, #cdd2df 0%, #dde0ea 40%, #d0d5e2 100%)'
  }

  currentThemeId = themeId
}

export function getCurrentTheme(): string {
  return currentThemeId
}

export function getAvailableThemes(): Array<{ id: string; name: string }> {
  return Object.values(BUNDLED_THEMES).map(t => ({ id: t.id, name: t.name }))
}
