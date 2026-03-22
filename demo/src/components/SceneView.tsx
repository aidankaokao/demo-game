import type { Scene, PlayerState } from '../types/game'

interface Props {
  scene: Scene
  player: PlayerState
  flavourText: string | null
  onChoice: (choiceId: string) => void
}

const DANGER_STARS = (n?: number) => n ? '★'.repeat(n) + '☆'.repeat(3 - n) : null

export default function SceneView({ scene, player, flavourText, onChoice }: Props) {
  const visibleChoices = scene.choices.filter(c => {
    if (c.requireFlag && !player.flags[c.requireFlag]) return false
    if (c.requireNoFlag && player.flags[c.requireNoFlag]) return false
    return true
  })

  return (
    <div className="scene-view">
      <div className="scene-container">
        <div className="scene-header">
          <div className="scene-location">當前位置</div>
          <div className="scene-name">{scene.name}</div>
        </div>

        <div className="scene-desc">{scene.description}</div>

        {flavourText && (
          <div className="flavour-text">{flavourText}</div>
        )}

        <div className="scene-choices-label">可進行的行動</div>
        <div className="scene-choices">
          {visibleChoices.map(choice => (
            <button
              key={choice.id}
              className="choice-btn"
              onClick={() => onChoice(choice.id)}
            >
              <span className="choice-arrow">▶</span>
              <span className="choice-label">
                <div>{choice.label}</div>
                {choice.description && (
                  <div className="choice-desc">{choice.description}</div>
                )}
                {DANGER_STARS(choice.danger) && (
                  <div className="choice-danger">{DANGER_STARS(choice.danger)}</div>
                )}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
