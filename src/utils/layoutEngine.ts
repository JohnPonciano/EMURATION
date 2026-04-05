import { Game, TileSize } from '../types'

export interface PlacedTile {
  game: Game
  col: number      // 1-indexed grid-column-start
  row: number      // 1-indexed grid-row-start
  colSpan: number
  rowSpan: number
}

export function getTileSpan(size: TileSize = 'normal'): { col: number; row: number } {
  switch (size) {
    case 'wide':  return { col: 2, row: 1 }
    case 'tall':  return { col: 1, row: 2 }
    case 'large': return { col: 2, row: 2 }
    default:      return { col: 1, row: 1 }
  }
}

/**
 * Pack games into a grid using a 2-D occupancy map.
 * Returns tiles with EXPLICIT col/row positions — no CSS auto-placement surprises.
 */
export function packGrid(
  games: Game[],
  cols = 6,
  rows = 3,
): PlacedTile[] {
  // occupancy[row][col] = true if cell taken
  const occ: boolean[][] = Array.from({ length: rows }, () => new Array(cols).fill(false))

  const placed: PlacedTile[] = []

  for (const game of games) {
    const { col: cs, row: rs } = getTileSpan(game.tileSize ?? 'normal')

    let found = false
    outer:
    for (let r = 0; r <= rows - rs; r++) {
      for (let c = 0; c <= cols - cs; c++) {
        // Check if bounding box is free
        let free = true
        for (let dr = 0; dr < rs && free; dr++)
          for (let dc = 0; dc < cs && free; dc++)
            if (occ[r + dr][c + dc]) free = false

        if (free) {
          // Mark cells occupied
          for (let dr = 0; dr < rs; dr++)
            for (let dc = 0; dc < cs; dc++)
              occ[r + dr][c + dc] = true

          placed.push({ game, col: c + 1, row: r + 1, colSpan: cs, rowSpan: rs })
          found = true
          break outer
        }
      }
    }
    if (!found) break // grid full — remaining go to next page
  }

  return placed
}

export function getGameBadge(game: Game): { text: string; type: 'jumpback' | 'beenwhile' } | null {
  if (game.systemTile) return null
  const now = Date.now()
  const DAY = 86_400_000
  if (game.lastPlayed && now - game.lastPlayed < DAY * 3)
    return { text: 'Jump back in!', type: 'jumpback' }
  if (game.lastPlayed && now - game.lastPlayed > DAY * 30)
    return { text: 'Been a while...', type: 'beenwhile' }
  return null
}

export function assignTileSizes(games: Game[]): Game[] {
  const now = Date.now()
  const DAY = 86_400_000
  return games.map(game => {
    if (game.tileSize) return game   // already set
    if (game.systemTile) return game
    if (game.featured || (game.lastPlayed && now - game.lastPlayed < DAY))
      return { ...game, tileSize: 'wide' as TileSize }
    return game
  })
}
