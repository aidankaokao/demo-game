import { endingText } from '../data/story'

interface Props {
  isEnding: boolean
  playerName: string
  onRestart: () => void
}

export default function GameOver({ isEnding, playerName, onRestart }: Props) {
  if (isEnding) {
    return (
      <div className="gameover-screen">
        <div className="gameover-title victory">完結</div>
        <div className="gameover-ending-text">
          {endingText.replace(/林逸風/g, playerName)}
        </div>
        <button className="btn-primary" onClick={onRestart}>
          重新開始
        </button>
      </div>
    )
  }

  return (
    <div className="gameover-screen">
      <div className="gameover-title defeat">氣絕</div>
      <div className="gameover-desc">
        {playerName}力竭倒地，眼前一片昏黑……{'\n\n'}
        江湖路漫漫，或許下次，能走得更遠。
      </div>
      <button className="btn-primary" onClick={onRestart}>
        再試一次
      </button>
    </div>
  )
}
