import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Home.css'

interface NavItem {
  en: string
  name: string
  description: string
  page?: string
  href?: string
  disabled?: boolean
}

const NAV_ITEMS: NavItem[] = [
  {
    en: 'Wuxia RPG',
    name: '青峰遺蹤',
    description: '文字武俠角色扮演遊戲——師父離奇失蹤，少年踏上江湖路，探索謎團，對抗鬼影門。',
    page: 'game',
  },
  {
    en: 'Wuxia Visual Novel',
    name: '江湖浮沉錄',
    description: '純文字武俠選擇遊戲——選擇門派，踏入江湖，每個抉擇都通往不同的命運。',
    page: 'jianghu',
  },
  {
    en: 'Knowledge Quiz',
    name: '博學問答',
    description: '四大主題知識問答——限時挑戰或悠閒作答，答題贏取最高榮耀，問鼎曠世奇才。',
    page: 'trivia',
  },
]

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <line x1="12" y1="2" x2="12" y2="5" />
      <line x1="12" y1="19" x2="12" y2="22" />
      <line x1="4.22" y1="4.22" x2="6.34" y2="6.34" />
      <line x1="17.66" y1="17.66" x2="19.78" y2="19.78" />
      <line x1="2" y1="12" x2="5" y2="12" />
      <line x1="19" y1="12" x2="22" y2="12" />
      <line x1="4.22" y1="19.78" x2="6.34" y2="17.66" />
      <line x1="17.66" y1="6.34" x2="19.78" y2="4.22" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}

export default function Home() {
  const navigate = useNavigate()
  const [isDark, setIsDark] = useState(true)

  return (
    <div className={`home-root${isDark ? '' : ' light'}`}>
      <div className="home-top-controls">
        <button
          className="theme-toggle"
          onClick={() => setIsDark(!isDark)}
          aria-label={isDark ? '切換為亮色模式' : '切換為深色模式'}
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>

      <header className="home-header">
        <p className="home-eyebrow">Game Demo</p>
        <h1 className="home-title">
          遊戲 <em>示範中心</em>
        </h1>
        <div className="home-divider" />
        <p className="home-subtitle">選取一個項目以繼續</p>
      </header>

      <nav className="home-grid">
        {NAV_ITEMS.map(item =>
          item.disabled ? (
            <div key={item.en} className="nav-card nav-card--disabled" aria-disabled="true">
              <span className="card-index">{item.en}</span>
              <div className="card-name">{item.name}</div>
              <p className="card-desc">{item.description}</p>
              <div className="card-footer">
                <span className="card-badge">Coming Soon</span>
              </div>
            </div>
          ) : item.page ? (
            <button
              key={item.en}
              className="nav-card nav-card--active"
              onClick={() => navigate(`/${item.page!}`)}
            >
              <span className="card-index">{item.en}</span>
              <div className="card-name">{item.name}</div>
              <p className="card-desc">{item.description}</p>
              <div className="card-footer">
                <span className="card-arrow">→</span>
                <span className="card-status">前往</span>
              </div>
            </button>
          ) : (
            <a
              key={item.en}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="nav-card nav-card--active"
            >
              <span className="card-index">{item.en}</span>
              <div className="card-name">{item.name}</div>
              <p className="card-desc">{item.description}</p>
              <div className="card-footer">
                <span className="card-arrow">→</span>
                <span className="card-status">前往</span>
              </div>
            </a>
          )
        )}
      </nav>
    </div>
  )
}
