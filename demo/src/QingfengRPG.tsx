import { useReducer } from 'react'
import type { GameState, GameAction, PlayerState } from './types/game'
import { getScene, SCENE_FLAVOR } from './data/scenes'
import { getEnemy } from './data/enemies'
import { createCombatState, processPlayerAction, processEnemyAction, resolveVictoryRewards } from './engine/combat'
import TitleScreen from './components/TitleScreen'
import StoryIntro from './components/StoryIntro'
import SceneView from './components/SceneView'
import CombatUI from './components/CombatUI'
import GameOver from './components/GameOver'
import StatusBar from './components/StatusBar'
import './QingfengRPG.css'

const initialPlayer: PlayerState = {
  name: '林逸風',
  hp: 80,
  maxHp: 80,
  mp: 40,
  maxMp: 40,
  attack: 15,
  defense: 5,
  gold: 20,
  items: [{ id: 'red-pill', count: 2 }],
  skills: ['basic-attack', 'sword-qi', 'defend', 'use-pill'],
  flags: {},
}

const initialState: GameState = {
  phase: 'title',
  player: initialPlayer,
  currentScene: 'stone-room',
  combat: null,
}

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME':
      return { ...state, phase: 'naming' }

    case 'SET_PLAYER_NAME':
      return {
        ...state,
        phase: 'intro',
        player: { ...state.player, name: action.name || state.player.name },
      }

    case 'FINISH_INTRO':
      return { ...state, phase: 'scene', currentScene: 'stone-room' }

    case 'GO_TO_SCENE': {
      if (action.sceneId === 'ending') return { ...state, phase: 'ending' }
      if (action.sceneId === 'gameover') return { ...state, phase: 'gameover' }
      return { ...state, phase: 'scene', currentScene: action.sceneId }
    }

    case 'SET_FLAG': {
      const newFlags = { ...state.player.flags, [action.flag]: true }
      let newPlayer = { ...state.player, flags: newFlags }

      // Special: searching room gives items
      if (action.flag === 'searched-room') {
        const existing = newPlayer.items.find(i => i.id === 'red-pill')
        if (existing) {
          newPlayer.items = newPlayer.items.map(i => i.id === 'red-pill' ? { ...i, count: i.count + 3 } : i)
        } else {
          newPlayer.items = [...newPlayer.items, { id: 'red-pill', count: 3 }]
        }
        newPlayer.gold += 10
      }

      return { ...state, player: newPlayer }
    }

    case 'GAIN_ITEM': {
      // Cost gold for shop
      if (state.currentScene === 'qingxi-town' && action.itemId === 'red-pill') {
        if (state.player.gold < 15) return state
        const existing = state.player.items.find(i => i.id === action.itemId)
        const newItems = existing
          ? state.player.items.map(i => i.id === action.itemId ? { ...i, count: i.count + action.count } : i)
          : [...state.player.items, { id: action.itemId, count: action.count }]
        return { ...state, player: { ...state.player, items: newItems, gold: state.player.gold - 15 } }
      }
      // Free item gain (rest at inn)
      const existing = state.player.items.find(i => i.id === action.itemId)
      const newItems = existing
        ? state.player.items.map(i => i.id === action.itemId ? { ...i, count: i.count + action.count } : i)
        : [...state.player.items, { id: action.itemId, count: action.count }]
      return { ...state, player: { ...state.player, items: newItems } }
    }

    case 'GAIN_GOLD':
      return { ...state, player: { ...state.player, gold: state.player.gold + action.amount } }

    case 'START_COMBAT': {
      const combatState = createCombatState(action.enemy, state.player.hp, action.thenScene, action.loseScene)
      return { ...state, phase: 'combat', combat: combatState }
    }

    case 'PLAYER_ATTACK': {
      if (!state.combat) return state
      const { newCombat, newPlayer } = processPlayerAction(state.combat, state.player, action.skillId)
      return { ...state, combat: newCombat, player: { ...newPlayer, hp: newCombat.playerHp } }
    }

    case 'ENEMY_ATTACK': {
      if (!state.combat) return state
      const { newCombat, newPlayerHp } = processEnemyAction(state.combat, state.combat.playerHp)
      return {
        ...state,
        combat: { ...newCombat, playerHp: newPlayerHp },
        player: { ...state.player, hp: newPlayerHp },
      }
    }

    case 'END_COMBAT': {
      if (!state.combat) return state
      if (!action.victory) {
        return { ...state, phase: 'gameover', combat: null }
      }
      const enemy = state.combat.enemy
      const { newPlayer } = resolveVictoryRewards(state.player, enemy)
      const flaggedPlayer = enemy.flagOnDefeat
        ? { ...newPlayer, flags: { ...newPlayer.flags, [enemy.flagOnDefeat]: true } }
        : newPlayer
      const thenScene = state.combat.thenScene
      if (thenScene === 'ending') {
        return { ...state, phase: 'ending', player: flaggedPlayer, combat: null }
      }
      return { ...state, phase: 'scene', player: flaggedPlayer, currentScene: thenScene, combat: null }
    }

    case 'RESTART':
      return { ...initialState, player: { ...initialPlayer } }

    default:
      return state
  }
}

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, initialState)

  const handleSceneChoice = (choiceId: string) => {
    const scene = getScene(state.currentScene)
    if (!scene) return
    const choice = scene.choices.find(c => c.id === choiceId)
    if (!choice) return

    const action = choice.action
    switch (action.type) {
      case 'go-to':
        dispatch({ type: 'GO_TO_SCENE', sceneId: action.sceneId })
        break
      case 'set-flag':
        dispatch({ type: 'SET_FLAG', flag: action.flag })
        dispatch({ type: 'GO_TO_SCENE', sceneId: action.thenScene })
        break
      case 'gain-item':
        dispatch({ type: 'GAIN_ITEM', itemId: action.itemId, count: action.count })
        dispatch({ type: 'GO_TO_SCENE', sceneId: action.thenScene })
        break
      case 'gain-gold':
        dispatch({ type: 'GAIN_GOLD', amount: action.amount })
        dispatch({ type: 'GO_TO_SCENE', sceneId: action.thenScene })
        break
      case 'combat': {
        const enemy = getEnemy(action.enemyId)
        if (!enemy) return
        dispatch({ type: 'START_COMBAT', enemy, thenScene: action.thenScene, loseScene: action.loseScene })
        break
      }
      case 'random-combat': {
        if (Math.random() < action.chance) {
          const enemy = getEnemy(action.enemyId)
          if (!enemy) return
          dispatch({ type: 'START_COMBAT', enemy, thenScene: action.thenScene, loseScene: action.loseScene })
        } else {
          dispatch({ type: 'GO_TO_SCENE', sceneId: action.thenScene })
        }
        break
      }
    }
  }

  const getFlavourText = (): string | null => {
    const flavors = SCENE_FLAVOR[state.currentScene]
    if (!flavors) return null
    for (const [flag, text] of Object.entries(flavors)) {
      if (state.player.flags[flag]) return text
    }
    return null
  }

  const currentScene = getScene(state.currentScene)

  return (
    <div className="game-root">
      {state.phase === 'title' && (
        <TitleScreen onStart={() => dispatch({ type: 'START_GAME' })} />
      )}
      {state.phase === 'naming' && (
        <div className="name-screen">
          <div className="name-card">
            <div className="name-title">為少年取名</div>
            <p className="name-desc">師父白晨道人收下的徒弟，你叫什麼名字？</p>
            <form
              className="name-form"
              onSubmit={e => {
                e.preventDefault()
                const fd = new FormData(e.currentTarget)
                const name = (fd.get('name') as string).trim()
                dispatch({ type: 'SET_PLAYER_NAME', name })
              }}
            >
              <input
                name="name"
                className="name-input"
                defaultValue="林逸風"
                maxLength={6}
                placeholder="輸入名字"
                autoFocus
              />
              <button type="submit" className="btn-primary">踏上江湖</button>
            </form>
          </div>
        </div>
      )}
      {state.phase === 'intro' && (
        <StoryIntro playerName={state.player.name} onFinish={() => dispatch({ type: 'FINISH_INTRO' })} />
      )}
      {(state.phase === 'scene' || state.phase === 'combat' || state.phase === 'ending') && (
        <>
          <StatusBar player={state.player} />
          {state.phase === 'scene' && currentScene && (
            <SceneView
              scene={currentScene}
              player={state.player}
              flavourText={getFlavourText()}
              onChoice={handleSceneChoice}
            />
          )}
          {state.phase === 'combat' && state.combat && (
            <CombatUI
              combat={state.combat}
              player={state.player}
              onPlayerAction={skillId => dispatch({ type: 'PLAYER_ATTACK', skillId })}
              onEnemyAction={() => dispatch({ type: 'ENEMY_ATTACK' })}
              onEndCombat={victory => dispatch({ type: 'END_COMBAT', victory })}
            />
          )}
          {state.phase === 'ending' && (
            <GameOver
              isEnding
              playerName={state.player.name}
              onRestart={() => dispatch({ type: 'RESTART' })}
            />
          )}
        </>
      )}
      {state.phase === 'gameover' && (
        <GameOver
          isEnding={false}
          playerName={state.player.name}
          onRestart={() => dispatch({ type: 'RESTART' })}
        />
      )}
    </div>
  )
}
