import type { Skill } from '../types/game'

export const SKILLS: Record<string, Skill> = {
  'basic-attack': {
    id: 'basic-attack',
    name: '普通攻擊',
    description: '以劍刺出，造成普通傷害',
    mpCost: 0,
    damageMultiplier: 1.0,
    type: 'attack',
  },
  'sword-qi': {
    id: 'sword-qi',
    name: '劍氣縱橫',
    description: '消耗 10 內力，以劍氣攻擊，造成大量傷害',
    mpCost: 10,
    damageMultiplier: 2.2,
    type: 'attack',
  },
  'defend': {
    id: 'defend',
    name: '防禦蓄力',
    description: '本回合減傷 50%，下回合攻擊力提升 20%',
    mpCost: 0,
    damageMultiplier: 0,
    type: 'defense',
  },
  'use-pill': {
    id: 'use-pill',
    name: '服用丹藥',
    description: '消耗一顆紅色丹藥，恢復 50 點氣血',
    mpCost: 0,
    damageMultiplier: 0,
    type: 'heal',
  },
}

export const getSkill = (id: string): Skill | undefined => SKILLS[id]
