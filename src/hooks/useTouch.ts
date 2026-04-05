import { useEffect, useRef } from 'react'

interface TouchHandlers {
  onSwipeLeft?: () => void
  onSwipeRight?: () => void
  onSwipeUp?: () => void
  onSwipeDown?: () => void
  onTap?: (x: number, y: number) => void
  onLongPress?: (x: number, y: number) => void
}

const SWIPE_THRESHOLD = 60   // px
const LONG_PRESS_MS   = 500  // ms

export function useTouch(el: React.RefObject<HTMLElement>, handlers: TouchHandlers) {
  const startRef = useRef<{ x: number; y: number; time: number } | null>(null)
  const longPressRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const handlersRef = useRef(handlers)
  handlersRef.current = handlers

  useEffect(() => {
    const target = el.current
    if (!target) return

    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0]
      startRef.current = { x: t.clientX, y: t.clientY, time: Date.now() }

      longPressRef.current = setTimeout(() => {
        if (startRef.current) {
          handlersRef.current.onLongPress?.(startRef.current.x, startRef.current.y)
        }
      }, LONG_PRESS_MS)
    }

    const onTouchEnd = (e: TouchEvent) => {
      if (longPressRef.current) clearTimeout(longPressRef.current)
      if (!startRef.current) return

      const t = e.changedTouches[0]
      const dx = t.clientX - startRef.current.x
      const dy = t.clientY - startRef.current.y
      const dt = Date.now() - startRef.current.time

      const absDx = Math.abs(dx)
      const absDy = Math.abs(dy)

      if (absDx < 10 && absDy < 10 && dt < 300) {
        handlersRef.current.onTap?.(t.clientX, t.clientY)
      } else if (absDx > SWIPE_THRESHOLD || absDy > SWIPE_THRESHOLD) {
        if (absDx > absDy) {
          if (dx > 0) handlersRef.current.onSwipeRight?.()
          else        handlersRef.current.onSwipeLeft?.()
        } else {
          if (dy > 0) handlersRef.current.onSwipeDown?.()
          else        handlersRef.current.onSwipeUp?.()
        }
      }

      startRef.current = null
    }

    const onTouchMove = (e: TouchEvent) => {
      if (!startRef.current) return
      const t = e.touches[0]
      const dx = Math.abs(t.clientX - startRef.current.x)
      const dy = Math.abs(t.clientY - startRef.current.y)
      // If moved significantly, cancel long press
      if (dx > 10 || dy > 10) {
        if (longPressRef.current) clearTimeout(longPressRef.current)
      }
    }

    target.addEventListener('touchstart', onTouchStart, { passive: true })
    target.addEventListener('touchend', onTouchEnd, { passive: true })
    target.addEventListener('touchmove', onTouchMove, { passive: true })

    return () => {
      target.removeEventListener('touchstart', onTouchStart)
      target.removeEventListener('touchend', onTouchEnd)
      target.removeEventListener('touchmove', onTouchMove)
      if (longPressRef.current) clearTimeout(longPressRef.current)
    }
  }, [el])
}
