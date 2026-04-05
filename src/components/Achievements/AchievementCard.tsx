import React from 'react'
import { GameAchievements } from '../../types/achievements'
import './AchievementCard.css'

interface Props {
  data: GameAchievements
  focused: boolean
  onClick: () => void
}

const PLATFORM_TAG_COLORS: Record<string, string> = {
  PSP:    '#00439c',
  PS1:    '#00439c',
  PS2:    '#00439c',
  NES:    '#e60012',
  SNES:   '#7b35a9',
  GBA:    '#8b1e3f',
  N64:    '#00b200',
  GC:     '#5a3ea0',
  WII:    '#009ac7',
  SWITCH: '#e60012',
  GENESIS:'#1a1aff',
  NDS:    '#d4000f',
}

export function AchievementCard({ data, focused, onClick }: Props) {
  const isComplete = data.earned >= data.total && data.total > 0
  const progress = data.total > 0 ? data.earned / data.total : 0
  const tagColor = PLATFORM_TAG_COLORS[data.platform] ?? '#555'

  // Render up to 7 mini achievement icons (earned + locked)
  const iconCount = Math.min(data.achievements.length, 7)
  const icons = data.achievements.slice(0, iconCount)

  return (
    <div className={`achievement-card ${focused ? 'focused' : ''}`} onClick={onClick}>
      {/* Platform tag */}
      <div className="card-platform-tag" style={{ background: tagColor }}>
        {data.platform}
      </div>

      <div className="card-body">
        {/* Cover art */}
        <div className="card-cover">
          {data.iconUrl ? (
            <img src={data.iconUrl} alt={data.title} draggable={false} />
          ) : (
            <div className="card-cover-placeholder" style={{ background: tagColor }}>
              <span>{data.platform}</span>
            </div>
          )}
          {isComplete && <div className="card-crown">♛</div>}
        </div>

        {/* Info */}
        <div className="card-info">
          <div className="card-title">{data.title}</div>

          {/* Mini achievement icons */}
          <div className="card-icons">
            {icons.map((ach, i) => (
              <div key={ach.id} className={`mini-icon ${ach.earned ? 'earned' : 'locked'}`}>
                {ach.iconUrl ? (
                  <img src={ach.iconUrl} alt={ach.title} draggable={false} />
                ) : (
                  <div className="mini-icon-placeholder" />
                )}
              </div>
            ))}
            {data.achievements.length > 7 && (
              <div className="mini-icon-more">+{data.achievements.length - 7}</div>
            )}
          </div>

          {/* Progress bar */}
          <div className="card-progress">
            <div className="progress-label">
              {isComplete ? (
                <span className="trophy-icon crown">♛</span>
              ) : (
                <span className="trophy-icon">🏆</span>
              )}
              <span className="progress-count">
                {data.earned}/{data.total}
              </span>
            </div>
            <div className="progress-bar">
              <div
                className={`progress-fill ${isComplete ? 'complete' : ''}`}
                style={{ width: `${progress * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
