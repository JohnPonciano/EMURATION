import { useEffect, useRef } from 'react'
import { useAppStore } from '../store/useAppStore'

// Standard gamepad button indices
const BTN = {
  A: 0,       // Confirm / Select
  B: 1,       // Back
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

const REPEAT_DELAY = 180  // ms before repeat starts
const REPEAT_RATE = 120   // ms between repeats

export function useGamepad(onConfirm: () => void) {
  const store = useAppStore()
  const heldRef = useRef<Record<number, number>>({}) // button -> timestamp pressed
  const rafRef = useRef<number>()

  useEffect(() => {
    const pollGamepad = () => {
      const gamepads = navigator.getGamepads()
      const gp = gamepads[0]

      if (gp) {
        const now = Date.now()

        const checkBtn = (idx: number, action: () => void) => {
          const pressed = gp.buttons[idx]?.pressed
          if (pressed) {
            const since = heldRef.current[idx]
            if (since === undefined) {
              heldRef.current[idx] = now
              action()
            } else if (now - since > REPEAT_DELAY && (now - since) % REPEAT_RATE < 20) {
              action()
            }
          } else {
            delete heldRef.current[idx]
          }
        }

        checkBtn(BTN.DPAD_UP, store.moveUp)
        checkBtn(BTN.DPAD_DOWN, store.moveDown)
        checkBtn(BTN.DPAD_LEFT, store.moveLeft)
        checkBtn(BTN.DPAD_RIGHT, store.moveRight)
        checkBtn(BTN.A, onConfirm)

        // Left stick
        const ax = gp.axes[0]
        const ay = gp.axes[1]
        if (Math.abs(ax) > 0.5 || Math.abs(ay) > 0.5) {
          const AXIS_BTN = 100
          if (!heldRef.current[AXIS_BTN] || Date.now() - heldRef.current[AXIS_BTN] > REPEAT_DELAY) {
            heldRef.current[AXIS_BTN] = Date.now()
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
  }, [onConfirm])
}
