import { Game, TileSize } from '../types'

export interface TileLayout {
  game: Game
  gridColumn: string
  gridRow: string
  tileSize: TileSize
}

/**
 * Assigns tile sizes based on game metadata.
 * - Recently played (< 1 day) → wide (featured, "Jump back in!")
 * - Has video/background → large (showcase)
 * - Played long ago (> 30 days) → normal with "Been a while" badge
 * - System tiles get their assigned size
 * - Everything else → normal
 */
export function assignTileSizes(games: Game[]): Game[] {
  const now = Date.now()
  const ONE_DAY = 86400000
  const THIRTY_DAYS = ONE_DAY * 30

  return games.map((game, i) => {
    if (game.tileSize) return game // already assigned

    let tileSize: TileSize = 'normal'

    if (game.systemTile) {
      tileSize = 'normal'
    } else if (game.featured || (game.lastPlayed && now - game.lastPlayed < ONE_DAY)) {
      tileSize = 'wide'
    } else if (game.videoPath || game.backgroundPath) {
      // First game with video/background gets large
      tileSize = 'large'
    }

    return { ...game, tileSize }
  })
}

/**
 * Determines the badge text for a game tile
 */
export function getGameBadge(game: Game): { text: string; type: 'jumpback' | 'beenwhile' } | null {
  if (game.systemTile) return null

  const now = Date.now()
  const ONE_DAY = 86400000
  const THIRTY_DAYS = ONE_DAY * 30

  if (game.lastPlayed && now - game.lastPlayed < ONE_DAY * 3) {
    return { text: 'Jump back in!', type: 'jumpback' }
  }

  if (game.lastPlayed && now - game.lastPlayed > THIRTY_DAYS) {
    return { text: 'Been a while...', type: 'beenwhile' }
  }

  return null
}

/**
 * CSS grid span values for each tile size
 */
export function getTileSpan(size: TileSize): { col: number; row: number } {
  switch (size) {
    case 'wide': return { col: 2, row: 1 }
    case 'tall': return { col: 1, row: 2 }
    case 'large': return { col: 2, row: 2 }
    default: return { col: 1, row: 1 }
  }
}
