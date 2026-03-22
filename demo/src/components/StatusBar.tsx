import type { PlayerState } from '../types/game'
import { ITEMS } from '../data/items'

interface Props {
  player: PlayerState
}

export default function StatusBar({ player }: Props) {
  const hpPct = Math.max(0, (player.hp / player.maxHp) * 100)
  const mpPct = Math.max(0, (player.mp / player.maxMp) * 100)

  return (
    <div className="status-bar">
      <div className="status-name">{player.name}</div>
      <div className="status-bars">
        <div className="status-bar-item">
          <span className="status-label">氣</span>
          <div className="bar-track">
            <div className="bar-fill hp" style={{ width: `${hpPct}%` }} />
          </div>
          <span className="status-val">{player.hp}/{player.maxHp}</span>
        </div>
        <div className="status-bar-item">
          <span className="status-label">力</span>
          <div className="bar-track">
            <div className="bar-fill mp" style={{ width: `${mpPct}%` }} />
          </div>
          <span className="status-val">{player.mp}/{player.maxMp}</span>
        </div>
      </div>
      <div className="status-gold">◈ {player.gold}</div>
      <div className="status-items">
        {player.items.map(stack => (
          <div key={stack.id} className="status-item-chip">
            {ITEMS[stack.id]?.name ?? stack.id} ×{stack.count}
          </div>
        ))}
      </div>
    </div>
  )
}
