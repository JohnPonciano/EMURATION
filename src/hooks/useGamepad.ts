import { useEffect, useRef } from 'react'
import { useAppStore } from '../store/useAppStore'

const BTN = {
  A: 0,
  B: 1,
  X: 2,
  Y: 3,
  LB: 4,
  RB: 5,
  LT: 6,
  RT: 7,
  SELECT: 8,
  START: 9,
  DPAD_UP: 12,
  DPAD_DOWN: 13,
  DPAD_LEFT: 14,
  DPAD_RIGHT: 15,
}

const REPEAT_DELAY = 180
const REPEAT_RATE = 120

export interface GamepadHandlers {
  onConfirm?: () => void
  onBack?: () => void
  onMenu?: () => void
  onEdit?: () => void
  onDetails?: () => void
  onLB?: () => void
  onRB?: () => void
  onLT?: () => void
  onRT?: () => void
}

export { BTN }

export function useGamepad(handlers: GamepadHandlers) {
  const store = useAppStore()
  const heldRef = useRef<Record<number, number>>({})
  const rafRef = useRef<number>()
  const handlersRef = useRef(handlers)
  handlersRef.current = handlers

  useEffect(() => {
    const pollGamepad = () => {
      const gamepads = navigator.getGamepads()
      const gp = gamepads[0]

      if (gp) {
        const now = Date.now()

        const checkBtn = (idx: number, action: () => void, useRepeat = true) => {
          const pressed = gp.buttons[idx]?.pressed
          if (pressed) {
            const since = heldRef.current[idx]
            if (since === undefined) {
              heldRef.current[idx] = now
              action()
            } else if (useRepeat && now - since > REPEAT_DELAY && (now - since) % REPEAT_RATE < 20) {
              action()
            }
          } else {
            delete heldRef.current[idx]
          }
        }

        checkBtn(BTN.DPAD_UP,    store.moveUp)
        checkBtn(BTN.DPAD_DOWN,  store.moveDown)
        checkBtn(BTN.DPAD_LEFT,  store.moveLeft)
        checkBtn(BTN.DPAD_RIGHT, store.moveRight)
        checkBtn(BTN.A, () => handlersRef.current.onConfirm?.(), false)
        checkBtn(BTN.B, () => handlersRef.current.onBack?.(), false)
        checkBtn(BTN.Y, () => handlersRef.current.onEdit?.(), false)
        checkBtn(BTN.X, () => handlersRef.current.onDetails?.(), false)
        checkBtn(BTN.START, () => handlersRef.current.onMenu?.(), false)
        checkBtn(BTN.LB, () => handlersRef.current.onLB?.(), false)
        checkBtn(BTN.RB, () => handlersRef.current.onRB?.(), false)
        checkBtn(BTN.LT, () => {
          store.prevPage()
          handlersRef.current.onLT?.()
        }, false)
        checkBtn(BTN.RT, () => {
          store.nextPage()
          handlersRef.current.onRT?.()
        }, false)

        // Left stick axes
        const ax = gp.axes[0]
        const ay = gp.axes[1]
        if (Math.abs(ax) > 0.5 || Math.abs(ay) > 0.5) {
          const AXIS_BTN = 100
          if (!heldRef.current[AXIS_BTN] || now - heldRef.current[AXIS_BTN] > REPEAT_DELAY) {
            heldRef.current[AXIS_BTN] = now
            if (ay < -0.5) store.moveUp()
            else if (ay > 0.5) store.moveDown()
            else if (ax < -0.5) store.moveLeft()
            else if (ax > 0.5) store.moveRight()
          }
        } else {
          delete heldRef.current[100]
        }
      }

      rafRef.current = requestAnimationFrame(pollGamepad)
    }

    rafRef.current = requestAnimationFrame(pollGamepad)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [])
}
