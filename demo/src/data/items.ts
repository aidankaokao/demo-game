import type { Item } from '../types/game'

export const ITEMS: Record<string, Item> = {
  'red-pill': {
    id: 'red-pill',
    name: '紅色丹藥',
    description: '恢復 50 點氣血',
    effect: 'heal-hp',
    value: 50,
  },
  'blue-pill': {
    id: 'blue-pill',
    name: '內力丹',
    description: '恢復 30 點內力',
    effect: 'heal-mp',
    value: 30,
  },
  'talisman': {
    id: 'talisman',
    name: '強化符紙',
    description: '本次戰鬥攻擊力提升 10',
    effect: 'attack-boost',
    value: 10,
  },
}

export const getItem = (id: string): Item | undefined => ITEMS[id]
