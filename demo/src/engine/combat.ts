import type { PlayerState, Enemy, CombatState } from '../types/game'
import { getItem } from '../data/items'

export function createCombatState(
  enemy: Enemy,
  playerHp: number,
  thenScene: string,
  loseScene: string,
): CombatState {
  return {
    enemy: { ...enemy },
    playerHp,
    enemyHp: enemy.hp,
    log: [`【遭遇${enemy.name}】`, enemy.description, ''],
    phase: 'player-turn',
    isDefending: false,
    pendingAttackBoost: 0,
    thenScene,
    loseScene,
    poisoned: false,
    poisonTurns: 0,
  }
}

export function calcPlayerDamage(
  player: PlayerState,
  skillId: string,
  pendingBoost: number,
): number {
  const baseAtk = player.attack + pendingBoost
  const variance = 0.9 + Math.random() * 0.2
  if (skillId === 'basic-attack') {
    return Math.max(1, Math.round(baseAtk * variance))
  }
  if (skillId === 'sword-qi') {
    return Math.max(1, Math.round(baseAtk * (2.0 + Math.random() * 0.5) * variance))
  }
  return 0
}

export function calcEnemyDamage(enemy: Enemy, isDefending: boolean): number {
  const variance = 0.85 + Math.random() * 0.3
  const raw = Math.round(enemy.attack * variance)
  return isDefending ? Math.max(1, Math.round(raw * 0.5)) : Math.max(1, raw)
}

export function processPlayerAction(
  combat: CombatState,
  player: PlayerState,
  skillId: string,
): { newCombat: CombatState; newPlayer: PlayerState; log: string[] } {
  let newCombat = { ...combat, log: [...combat.log] }
  let newPlayer = { ...player, items: player.items.map(i => ({ ...i })) }
  const log: string[] = []

  if (skillId === 'defend') {
    newCombat.isDefending = true
    newCombat.pendingAttackBoost = Math.round(player.attack * 0.2)
    log.push('你擺出防守架式，氣沉丹田，蓄積力道……')
    return { newCombat: { ...newCombat, phase: 'enemy-turn', log: [...newCombat.log, ...log] }, newPlayer, log }
  }

  if (skillId === 'use-pill') {
    const pillIdx = newPlayer.items.findIndex(i => i.id === 'red-pill')
    if (pillIdx === -1) {
      log.push('你摸了摸懷中，沒有丹藥了……')
      return { newCombat: { ...newCombat, log: [...newCombat.log, ...log] }, newPlayer, log }
    }
    const item = getItem('red-pill')!
    newPlayer.hp = Math.min(newPlayer.maxHp, newPlayer.hp + item.value)
    newPlayer.items = newPlayer.items
      .map(i => i.id === 'red-pill' ? { ...i, count: i.count - 1 } : i)
      .filter(i => i.count > 0)
    log.push(`你服下一顆紅色丹藥，氣血恢復了 ${item.value} 點。`)
    return { newCombat: { ...newCombat, phase: 'enemy-turn', log: [...newCombat.log, ...log] }, newPlayer, log }
  }

  // Attack skills
  const dmg = calcPlayerDamage(player, skillId, newCombat.pendingAttackBoost)
  newCombat.pendingAttackBoost = 0
  newCombat.enemyHp = Math.max(0, newCombat.enemyHp - dmg)

  if (skillId === 'sword-qi') {
    newPlayer.mp = Math.max(0, newPlayer.mp - 10)
    log.push(`你運功催動劍氣，劍光如虹斬出，對${combat.enemy.name}造成了 ${dmg} 點傷害！`)
  } else {
    log.push(`你揮劍攻擊，對${combat.enemy.name}造成了 ${dmg} 點傷害。`)
  }

  if (newCombat.enemyHp <= 0) {
    log.push(`${combat.enemy.name}搖搖欲墜，轟然倒地！`)
    newCombat.phase = 'victory'
    newCombat.log = [...newCombat.log, ...log]
    return { newCombat, newPlayer, log }
  }

  newCombat.phase = 'enemy-turn'
  newCombat.log = [...newCombat.log, ...log]
  return { newCombat, newPlayer, log }
}

export function processEnemyAction(
  combat: CombatState,
  playerHp: number,
): { newCombat: CombatState; newPlayerHp: number; log: string[] } {
  const log: string[] = []
  let newCombat = { ...combat }
  let newPlayerHp = playerHp

  // Boss special: poison attack (every 3rd turn roughly)
  if (combat.enemy.isBoss && Math.random() < 0.25) {
    newCombat.poisoned = true
    newCombat.poisonTurns = 3
    log.push(`${combat.enemy.name}噴出一口毒霧！你中毒了（持續 3 回合）`)
  }

  // Poison damage
  if (newCombat.poisoned && newCombat.poisonTurns > 0) {
    const poisonDmg = 8
    newPlayerHp = Math.max(0, newPlayerHp - poisonDmg)
    newCombat.poisonTurns -= 1
    if (newCombat.poisonTurns <= 0) {
      newCombat.poisoned = false
      log.push(`毒液侵蝕，你損失了 ${poisonDmg} 點氣血（毒效消退）。`)
    } else {
      log.push(`毒液侵蝕，你損失了 ${poisonDmg} 點氣血（剩餘 ${newCombat.poisonTurns} 回合）。`)
    }
  }

  const dmg = calcEnemyDamage(combat.enemy, combat.isDefending)
  newPlayerHp = Math.max(0, newPlayerHp - dmg)

  if (combat.isDefending) {
    log.push(`${combat.enemy.name}向你劈來，你舉劍相擋，僅受了 ${dmg} 點傷害。`)
  } else {
    log.push(`${combat.enemy.name}出手攻擊，你受到了 ${dmg} 點傷害！`)
  }

  newCombat.isDefending = false

  if (newPlayerHp <= 0) {
    newCombat.phase = 'defeat'
    log.push('你力竭倒地，眼前一片昏黑……')
  } else {
    newCombat.phase = 'player-turn'
  }

  newCombat.log = [...newCombat.log, ...log]
  return { newCombat: { ...newCombat, playerHp: newPlayerHp }, newPlayerHp, log }
}

export function resolveVictoryRewards(
  player: PlayerState,
  enemy: Enemy,
): { gold: number; itemId?: string; newPlayer: PlayerState } {
  const [minGold, maxGold] = enemy.goldDrop
  const gold = minGold + Math.floor(Math.random() * (maxGold - minGold + 1))
  let itemId: string | undefined = undefined
  let newPlayer = { ...player, gold: player.gold + gold, items: [...player.items] }

  if (enemy.itemDrop && Math.random() < enemy.itemDrop.chance) {
    itemId = enemy.itemDrop.id
    const existing = newPlayer.items.find(i => i.id === itemId)
    if (existing) {
      newPlayer.items = newPlayer.items.map(i => i.id === itemId ? { ...i, count: i.count + 1 } : i)
    } else {
      newPlayer.items = [...newPlayer.items, { id: itemId!, count: 1 }]
    }
  }

  return { gold, itemId, newPlayer }
}
