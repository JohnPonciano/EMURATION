import React from 'react'
import './BottomBar.css'

export interface BottomBarHint {
  btn: 'A' | 'B' | 'X' | 'Y' | 'MINUS' | 'PLUS'
  label: string
}

interface Props {
  leftHints?: BottomBarHint[]
  rightHints?: BottomBarHint[]
  totalPages?: number
  currentPage?: number
  onDotClick?: (page: number) => void
  centerContent?: React.ReactNode
}

const BTN_SYMBOLS: Record<string, { symbol: string; className: string }> = {
  A:     { symbol: 'A',  className: 'btn-a' },
  B:     { symbol: 'B',  className: 'btn-b' },
  X:     { symbol: 'X',  className: 'btn-x' },
  Y:     { symbol: 'Y',  className: 'btn-y' },
  MINUS: { symbol: '⊖', className: 'btn-sys' },
  PLUS:  { symbol: '+', className: 'btn-sys' },
}

function Hint({ hint }: { hint: BottomBarHint }) {
  const { symbol, className } = BTN_SYMBOLS[hint.btn]
  return (
    <span className="hint">
      <span className={`btn-icon ${className}`}>{symbol}</span>
      {hint.label}
    </span>
  )
}

export function BottomBar({ leftHints, rightHints, totalPages, currentPage, onDotClick, centerContent }: Props) {
  const showDots = totalPages !== undefined && totalPages > 1

  return (
    <div className="bottombar">
      <div className="bottombar-left">
        {leftHints?.map((h, i) => <Hint key={i} hint={h} />)}
      </div>

      <div className="bottombar-center">
        {centerContent ?? (showDots && (
          <div className="page-dots">
            {Array.from({ length: totalPages! }).map((_, i) => (
              <button
                key={i}
                className={`dot ${i === currentPage ? 'active' : ''}`}
                onClick={() => onDotClick?.(i)}
              />
            ))}
          </div>
        ))}
      </div>

      <div className="bottombar-right">
        {rightHints?.map((h, i) => <Hint key={i} hint={h} />)}
      </div>
    </div>
  )
}
