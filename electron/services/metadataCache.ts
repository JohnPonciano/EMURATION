import { promises as fs } from 'fs'
import * as path from 'path'
import { app } from 'electron'

interface CachedMetadata {
  gameId: string
  title?: string
  coverPath?: string
  description?: string
  developer?: string
  publisher?: string
  releaseYear?: number
  retroAchievementsId?: number
  fetchedAt: number
}

interface CacheStore {
  version: number
  entries: Record<string, CachedMetadata>
}

const CACHE_VERSION = 1
const CACHE_TTL = 7 * 24 * 60 * 60 * 1000 // 7 days

function getCachePath(): string {
  return path.join(app.getPath('userData'), 'metadata-cache.json')
}

let cache: CacheStore | null = null

async function loadCache(): Promise<CacheStore> {
  if (cache) return cache
  try {
    const data = await fs.readFile(getCachePath(), 'utf-8')
    const parsed = JSON.parse(data) as CacheStore
    if (parsed.version !== CACHE_VERSION) throw new Error('version mismatch')
    cache = parsed
  } catch {
    cache = { version: CACHE_VERSION, entries: {} }
  }
  return cache
}

async function saveCache(): Promise<void> {
  if (!cache) return
  const tmp = getCachePath() + '.tmp'
  await fs.writeFile(tmp, JSON.stringify(cache, null, 2), 'utf-8')
  await fs.rename(tmp, getCachePath())
}

export async function getMetadata(gameId: string): Promise<CachedMetadata | null> {
  const store = await loadCache()
  const entry = store.entries[gameId]
  if (!entry) return null
  if (Date.now() - entry.fetchedAt > CACHE_TTL) return null
  return entry
}

export async function setMetadata(meta: CachedMetadata): Promise<void> {
  const store = await loadCache()
  store.entries[meta.gameId] = { ...meta, fetchedAt: Date.now() }
  await saveCache()
}

export async function clearCache(): Promise<void> {
  cache = { version: CACHE_VERSION, entries: {} }
  await saveCache()
}

export async function getCacheStats(): Promise<{ count: number; size: number }> {
  const store = await loadCache()
  const count = Object.keys(store.entries).length
  try {
    const stat = await fs.stat(getCachePath())
    return { count, size: stat.size }
  } catch {
    return { count, size: 0 }
  }
}
