import type { Enemy } from '../types/game'

export const ENEMIES: Record<string, Enemy> = {
  'bandit': {
    id: 'bandit',
    name: '山間強盜',
    hp: 60,
    maxHp: 60,
    attack: 8,
    defense: 2,
    goldDrop: [5, 12],
    itemDrop: { id: 'red-pill', chance: 0.3 },
    description: '一名手持短刀的山間盜匪，眼神兇狠，身手平平。',
  },
  'shadow-spy': {
    id: 'shadow-spy',
    name: '鬼影門探子',
    hp: 100,
    maxHp: 100,
    attack: 14,
    defense: 4,
    goldDrop: [12, 22],
    itemDrop: { id: 'blue-pill', chance: 0.5 },
    flagOnDefeat: 'defeated-spy',
    description: '身著黑衣，腰懸暗器，舉止神秘，顯然是訓練有素的殺手。',
  },
  'shadow-captain': {
    id: 'shadow-captain',
    name: '鬼影門隊長',
    hp: 200,
    maxHp: 200,
    attack: 20,
    defense: 8,
    goldDrop: [30, 50],
    itemDrop: { id: 'talisman', chance: 1.0 },
    flagOnDefeat: 'defeated-boss',
    isBoss: true,
    description: '面容冷峻，劍眉入鬢，腰佩長刀，一身殺氣令人膽寒。據聞此人江湖稱號「夜刃」，從未失手。',
  },
}

export const getEnemy = (id: string): Enemy | undefined => {
  const template = ENEMIES[id]
  if (!template) return undefined
  return { ...template }
}
