export interface PlayerState {
  name: string
  hp: number
  maxHp: number
  mp: number
  maxMp: number
  attack: number
  defense: number
  gold: number
  items: ItemStack[]
  skills: string[]
  flags: Record<string, boolean>
}

export interface ItemStack {
  id: string
  count: number
}

export interface Item {
  id: string
  name: string
  description: string
  effect: 'heal-hp' | 'heal-mp' | 'attack-boost'
  value: number
}

export interface Skill {
  id: string
  name: string
  description: string
  mpCost: number
  damageMultiplier: number
  type: 'attack' | 'defense' | 'heal'
}

export interface Enemy {
  id: string
  name: string
  hp: number
  maxHp: number
  attack: number
  defense: number
  goldDrop: [number, number]
  itemDrop?: { id: string; chance: number }
  flagOnDefeat?: string
  isBoss?: boolean
  description: string
}

export interface SceneChoice {
  id: string
  label: string
  description?: string
  danger?: number
  requireFlag?: string
  requireNoFlag?: string
  action: SceneAction
}

export type SceneAction =
  | { type: 'go-to'; sceneId: string }
  | { type: 'combat'; enemyId: string; thenScene: string; loseScene: string }
  | { type: 'random-combat'; enemyId: string; chance: number; thenScene: string; loseScene: string }
  | { type: 'set-flag'; flag: string; thenScene: string }
  | { type: 'gain-item'; itemId: string; count: number; thenScene: string }
  | { type: 'gain-gold'; amount: number; thenScene: string }

export interface Scene {
  id: string
  name: string
  description: string
  choices: SceneChoice[]
  bgMood?: 'mountain' | 'town' | 'ruins' | 'inn'
}

export type GamePhase =
  | 'title'
  | 'naming'
  | 'intro'
  | 'scene'
  | 'combat'
  | 'gameover'
  | 'ending'

export interface CombatState {
  enemy: Enemy
  playerHp: number
  enemyHp: number
  log: string[]
  phase: 'player-turn' | 'enemy-turn' | 'animating' | 'victory' | 'defeat'
  isDefending: boolean
  pendingAttackBoost: number
  thenScene: string
  loseScene: string
  poisoned: boolean
  poisonTurns: number
}

export type GameAction =
  | { type: 'START_GAME' }
  | { type: 'SET_PLAYER_NAME'; name: string }
  | { type: 'FINISH_INTRO' }
  | { type: 'GO_TO_SCENE'; sceneId: string }
  | { type: 'SET_FLAG'; flag: string }
  | { type: 'GAIN_ITEM'; itemId: string; count: number }
  | { type: 'GAIN_GOLD'; amount: number }
  | { type: 'START_COMBAT'; enemy: Enemy; thenScene: string; loseScene: string }
  | { type: 'PLAYER_ATTACK'; skillId: string }
  | { type: 'ENEMY_ATTACK' }
  | { type: 'END_COMBAT'; victory: boolean }
  | { type: 'RESTART' }

export interface GameState {
  phase: GamePhase
  player: PlayerState
  currentScene: string
  combat: CombatState | null
}
