import { useEffect, useRef } from 'react'
import type { CombatState, PlayerState } from '../types/game'
import { SKILLS } from '../data/skills'
import { ITEMS } from '../data/items'
import { resolveVictoryRewards } from '../engine/combat'

interface Props {
  combat: CombatState
  player: PlayerState
  onPlayerAction: (skillId: string) => void
  onEnemyAction: () => void
  onEndCombat: (victory: boolean) => void
}

export default function CombatUI({ combat, player, onPlayerAction, onEnemyAction, onEndCombat }: Props) {
  const logRef = useRef<HTMLDivElement>(null)
  const hasActed = useRef(false)

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight
    }
  }, [combat.log])

  useEffect(() => {
    if (combat.phase === 'enemy-turn' && !hasActed.current) {
      hasActed.current = true
      const timer = setTimeout(() => {
        onEnemyAction()
        hasActed.current = false
      }, 800)
      return () => clearTimeout(timer)
    }
  }, [combat.phase, onEnemyAction])

  const hpPct = (combat.playerHp / player.maxHp) * 100
  const enemyHpPct = (combat.enemyHp / combat.enemy.maxHp) * 100
  const mpPct = (player.mp / player.maxMp) * 100

  const canUseSkill = (skillId: string) => {
    if (combat.phase !== 'player-turn') return false
    const skill = SKILLS[skillId]
    if (!skill) return false
    if (skill.mpCost > player.mp) return false
    if (skillId === 'use-pill') {
      const hasItem = player.items.some(i => i.id === 'red-pill' && i.count > 0)
      return hasItem
    }
    return true
  }

  const { gold, itemId } = combat.phase === 'victory'
    ? resolveVictoryRewards(player, combat.enemy)
    : { gold: 0, itemId: undefined }

  return (
    <div className="combat-ui">
      <div className="combat-container">
        <div className="combat-header">
          <div className="combat-title">⚔ 遭遇戰鬥</div>
        </div>

        <div className="combat-fighters">
          <div className="fighter-card player-card">
            <div className="fighter-name">{player.name}</div>
            <div className="fighter-hp-track">
              <div className="fighter-hp-fill" style={{ width: `${Math.max(0, hpPct)}%` }} />
            </div>
            <div className="fighter-hp-text">氣血 {combat.playerHp}/{player.maxHp}</div>
            <div className="fighter-mp-track">
              <div className="fighter-mp-fill" style={{ width: `${mpPct}%` }} />
            </div>
            <div className="fighter-hp-text">內力 {player.mp}/{player.maxMp}</div>
            <div className="combat-status-badge">
              {combat.isDefending && <span className="badge">防禦中</span>}
              {combat.poisoned && <span className="badge danger">中毒 {combat.poisonTurns}回</span>}
              {combat.pendingAttackBoost > 0 && <span className="badge">攻擊蓄力</span>}
            </div>
          </div>

          <div className="combat-vs">VS</div>

          <div className="fighter-card enemy">
            <div className="fighter-name">{combat.enemy.name}</div>
            <div className="fighter-hp-track">
              <div className="fighter-hp-fill" style={{ width: `${Math.max(0, enemyHpPct)}%` }} />
            </div>
            <div className="fighter-hp-text">氣血 {combat.enemyHp}/{combat.enemy.maxHp}</div>
            {combat.enemy.isBoss && <div className="badge danger" style={{ marginTop: 6, display: 'inline-block' }}>BOSS</div>}
            <div className="enemy-desc-text">{combat.enemy.description}</div>
          </div>
        </div>

        <div className="combat-log" ref={logRef}>
          {combat.log.map((entry, i) => (
            <div
              key={i}
              className={`log-entry ${entry.includes('造成') || entry.includes('受到') ? 'damage' : ''} ${entry.includes('勝利') || entry.includes('恢復') ? 'success' : ''} ${entry.includes('【') ? 'highlight' : ''}`}
            >
              {entry || '\u00A0'}
            </div>
          ))}
        </div>

        {combat.phase === 'player-turn' && (
          <div className="combat-actions">
            {player.skills.map(skillId => {
              const skill = SKILLS[skillId]
              if (!skill) return null
              return (
                <button
                  key={skillId}
                  className="skill-btn"
                  disabled={!canUseSkill(skillId)}
                  onClick={() => onPlayerAction(skillId)}
                >
                  <div className="skill-name">{skill.name}</div>
                  {skill.mpCost > 0 && <div className="skill-cost">消耗 {skill.mpCost} 內力</div>}
                  {skillId === 'use-pill' && (
                    <div className="skill-cost">
                      丹藥 ×{player.items.find(i => i.id === 'red-pill')?.count ?? 0}
                    </div>
                  )}
                  <div className="skill-desc">{skill.description}</div>
                </button>
              )
            })}
          </div>
        )}

        {combat.phase === 'enemy-turn' && (
          <div className="combat-actions">
            <div className="skill-btn" style={{ opacity: 0.5, cursor: 'wait', gridColumn: '1/-1', textAlign: 'center' }}>
              <div className="skill-name" style={{ animation: 'pulse 1s ease infinite' }}>對方行動中……</div>
            </div>
          </div>
        )}

        {combat.phase === 'victory' && (
          <div className="combat-result">
            <div className="result-title victory">勝利</div>
            <div className="result-rewards">
              擊敗 {combat.enemy.name}！<br />
              獲得 {gold} 兩銀錢
              {itemId && `、${ITEMS[itemId]?.name ?? itemId} ×1`}
            </div>
            <button className="btn-primary" onClick={() => onEndCombat(true)}>
              繼續前行
            </button>
          </div>
        )}

        {combat.phase === 'defeat' && (
          <div className="combat-result">
            <div className="result-title defeat">落敗</div>
            <div className="result-rewards">
              你力竭倒地，江湖路，就此終結……
            </div>
            <button className="btn-primary" onClick={() => onEndCombat(false)}>
              繼續
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
