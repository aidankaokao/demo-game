import { useNavigate } from 'react-router-dom'

interface Props {
  onStart: () => void
}

export default function TitleScreen({ onStart }: Props) {
  const navigate = useNavigate()

  return (
    <div className="title-screen">
      <button className="title-back-btn" onClick={() => navigate('/')} aria-label="返回首頁">
        ← 首頁
      </button>
      <div className="title-deco">Wuxia RPG · 武俠角色扮演</div>
      <div className="title-main">青峰遺蹤</div>
      <div className="title-sub">尋師之路</div>
      <div className="title-divider" />
      <p className="title-desc">
        師父白晨道人離奇失蹤，只留下一截斷劍與一行血書。<br />
        少年踏上江湖路，前方是未知的危機，<br />
        與從未說完的秘密……
      </p>
      <button className="btn-primary" onClick={onStart}>
        開始遊戲
      </button>
      <div className="title-version">v0.1.0 · 文字武俠 RPG</div>
    </div>
  )
}
