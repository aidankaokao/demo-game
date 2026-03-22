import { useState, useEffect, useRef, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import './Trivia.css'

type TriviaPhase = 'title' | 'mode-select' | 'theme-select' | 'playing' | 'result'
type Mode = 'timed' | 'relaxed'
type Theme = 'history' | 'science' | 'geography' | 'literature' | 'mixed'
type AnswerResult = 'correct' | 'wrong' | 'timeout'

interface Question {
  theme: Exclude<Theme, 'mixed'>
  text: string
  options: string[]
  correct: number
}

interface FloatScore { text: string; key: number }

// ── Question Bank ──────────────────────────────────────────────────────────

const QUESTION_BANK: Question[] = [
  // History
  { theme: 'history', text: '「兵馬俑」是哪位帝王下令建造的陪葬品？', options: ['秦始皇', '漢武帝', '唐太宗', '明太祖'], correct: 0 },
  { theme: 'history', text: '唐朝哪位皇帝在位期間開創了「貞觀之治」？', options: ['唐玄宗', '唐太宗', '唐高祖', '唐肅宗'], correct: 1 },
  { theme: 'history', text: '現今保存最完整的萬里長城，主要是哪個朝代修建的？', options: ['秦朝', '漢朝', '宋朝', '明朝'], correct: 3 },
  { theme: 'history', text: '拿破崙在哪一場戰役中最終戰敗，結束政治生涯？', options: ['奧斯特里茨戰役', '特拉法加海戰', '滑鐵盧戰役', '博羅季諾戰役'], correct: 2 },
  { theme: 'history', text: '漢朝張騫出使西域，開拓的著名貿易路線稱為？', options: ['茶馬古道', '絲綢之路', '海上絲路', '鹽道'], correct: 1 },
  { theme: 'history', text: '歐洲文藝復興運動最初發源於哪個國家？', options: ['法國', '德國', '英國', '義大利'], correct: 3 },
  { theme: 'history', text: '中國古代「四大發明」不包含以下哪一項？', options: ['火藥', '望遠鏡', '指南針', '印刷術'], correct: 1 },
  { theme: 'history', text: '中國歷史上第一個統一的封建中央集權王朝是？', options: ['周朝', '漢朝', '秦朝', '商朝'], correct: 2 },
  { theme: 'history', text: '孔子所創立的哲學學派稱為？', options: ['道家', '法家', '墨家', '儒家'], correct: 3 },
  { theme: 'history', text: '哥倫布首次抵達美洲大陸的年份是？', options: ['1292年', '1492年', '1392年', '1592年'], correct: 1 },
  // Science
  { theme: 'science', text: '光在真空中的速度約為每秒多少公里？', options: ['30萬公里', '3萬公里', '300萬公里', '3000公里'], correct: 0 },
  { theme: 'science', text: '人體中含量最多的化學元素是？', options: ['碳', '氫', '氧', '氮'], correct: 2 },
  { theme: 'science', text: 'DNA的雙螺旋結構由誰共同發現？', options: ['達爾文與孟德爾', '巴斯德與科赫', '居禮夫人與愛因斯坦', '華生與克里克'], correct: 3 },
  { theme: 'science', text: '化學元素週期表中，原子序數為 1 的元素是？', options: ['氦', '氫', '鋰', '碳'], correct: 1 },
  { theme: 'science', text: '牛頓第一運動定律又稱為？', options: ['加速度定律', '萬有引力定律', '慣性定律', '作用力定律'], correct: 2 },
  { theme: 'science', text: '地球大氣層中含量最多的氣體是？', options: ['氧氣', '二氧化碳', '氬氣', '氮氣'], correct: 3 },
  { theme: 'science', text: '細胞中被稱為「動力工廠」的胞器是？', options: ['粒線體', '葉綠體', '核糖體', '高基氏體'], correct: 0 },
  { theme: 'science', text: '愛因斯坦著名的質能方程式為？', options: ['F=ma', 'E=mv²', 'E=mc²', 'E=mgh'], correct: 2 },
  { theme: 'science', text: '哪種血型的人被稱為「萬能供血者」？', options: ['A型', 'O型', 'B型', 'AB型'], correct: 1 },
  { theme: 'science', text: '以下哪個是水的正確化學式？', options: ['HO', 'H₂O₂', 'H₃O', 'H₂O'], correct: 3 },
  // Geography
  { theme: 'geography', text: '世界上領土面積最大的國家是？', options: ['俄羅斯', '加拿大', '中國', '美國'], correct: 0 },
  { theme: 'geography', text: '尼羅河是世界上最長的河流之一，主要流經哪個大洲？', options: ['亞洲', '非洲', '南美洲', '歐洲'], correct: 1 },
  { theme: 'geography', text: '世界最高峰聖母峰位於哪兩國的邊境之間？', options: ['中國與巴基斯坦', '印度與尼泊爾', '中國與尼泊爾', '尼泊爾與不丹'], correct: 2 },
  { theme: 'geography', text: '澳洲的首都是哪座城市？', options: ['雪梨', '墨爾本', '布里斯本', '坎培拉'], correct: 3 },
  { theme: 'geography', text: '台灣的最高峰是？', options: ['玉山', '雪山', '秀姑巒山', '南湖大山'], correct: 0 },
  { theme: 'geography', text: '撒哈拉沙漠是世界最大的熱帶沙漠，位於哪個大洲？', options: ['亞洲', '大洋洲', '非洲', '南美洲'], correct: 2 },
  { theme: 'geography', text: '以下哪個海峽連接地中海與大西洋？', options: ['麥哲倫海峽', '直布羅陀海峽', '白令海峽', '台灣海峽'], correct: 1 },
  { theme: 'geography', text: '世界上面積最大的海洋是？', options: ['印度洋', '大西洋', '北冰洋', '太平洋'], correct: 3 },
  { theme: 'geography', text: '亞馬遜河的大部分流域位於哪個國家境內？', options: ['巴西', '阿根廷', '秘魯', '哥倫比亞'], correct: 0 },
  { theme: 'geography', text: '日本的首都是哪座城市？', options: ['大阪', '京都', '名古屋', '東京'], correct: 3 },
  // Literature
  { theme: 'literature', text: '《紅樓夢》的主要作者是誰？', options: ['曹雪芹', '羅貫中', '施耐庵', '吳承恩'], correct: 0 },
  { theme: 'literature', text: '被後人尊稱為「詩聖」的唐代詩人是？', options: ['李白', '杜甫', '白居易', '王維'], correct: 1 },
  { theme: 'literature', text: '「床前明月光，疑是地上霜」出自李白的哪首詩？', options: ['《春曉》', '《靜夜思》', '《登鸛雀樓》', '《望廬山瀑布》'], correct: 1 },
  { theme: 'literature', text: '莎士比亞悲劇《哈姆雷特》的主角是哪個國家的王子？', options: ['英國', '法國', '丹麥', '挪威'], correct: 2 },
  { theme: 'literature', text: '《西遊記》中，唐僧取經途中共收了幾位徒弟？', options: ['兩位', '四位', '五位', '三位'], correct: 3 },
  { theme: 'literature', text: '《三國演義》中「桃園三結義」的三人是誰？', options: ['劉備、關羽、張飛', '曹操、劉備、孫權', '諸葛亮、關羽、趙雲', '劉備、諸葛亮、關羽'], correct: 0 },
  { theme: 'literature', text: '《水滸傳》主要描寫哪個朝代的江湖故事？', options: ['唐朝', '元朝', '宋朝', '明朝'], correct: 2 },
  { theme: 'literature', text: '日本古典小說《源氏物語》的作者是誰？', options: ['清少納言', '小野小町', '和泉式部', '紫式部'], correct: 3 },
  { theme: 'literature', text: '《老人與海》是哪位美國作家的代表作？', options: ['馬克吐溫', '海明威', '福克納', '史坦貝克'], correct: 1 },
  { theme: 'literature', text: '「春眠不覺曉，處處聞啼鳥」出自哪首詩？', options: ['《春日》', '《春望》', '《春行》', '《春曉》'], correct: 3 },
]

// ── Constants ──────────────────────────────────────────────────────────────

const THEME_LABELS: Record<Exclude<Theme, 'mixed'>, string> = {
  history: '歷史',
  science: '科學',
  geography: '地理',
  literature: '文學',
}

const CONFETTI_COLORS = ['#e05c5c', '#c8a96e', '#5c9ee0', '#4caf7d', '#e07c5c', '#9e5ce0', '#5ce0d8', '#e0c85c']
const OPTION_LETTERS = ['A', 'B', 'C', 'D']
const TOTAL_QUESTIONS = 10
const TIMER_SECONDS = 15

// ── Helpers ────────────────────────────────────────────────────────────────

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function getQuestions(theme: Theme): Question[] {
  if (theme === 'mixed') return shuffle(QUESTION_BANK).slice(0, TOTAL_QUESTIONS)
  return shuffle(QUESTION_BANK.filter(q => q.theme === theme)).slice(0, TOTAL_QUESTIONS)
}

interface RankInfo { title: string; colorClass: string; stars: number; isRainbow: boolean }

function getRankInfo(correctCount: number, mode: Mode | null, answers: AnswerResult[]): RankInfo {
  const perfect = correctCount === TOTAL_QUESTIONS && mode === 'timed' && answers.every(a => a === 'correct')
  if (perfect)              return { title: '曠世奇才', colorClass: 'tq-rank--gold', stars: 3, isRainbow: true }
  if (correctCount === 10)  return { title: '狀元',   colorClass: 'tq-rank--gold',   stars: 3, isRainbow: false }
  if (correctCount >= 8)    return { title: '進士',   colorClass: 'tq-rank--gold',   stars: 3, isRainbow: false }
  if (correctCount >= 6)    return { title: '舉人',   colorClass: 'tq-rank--silver', stars: 2, isRainbow: false }
  if (correctCount >= 4)    return { title: '秀才',   colorClass: 'tq-rank--muted',  stars: 2, isRainbow: false }
  return                           { title: '初學者', colorClass: 'tq-rank--muted',  stars: 1, isRainbow: false }
}

// ── Component ──────────────────────────────────────────────────────────────

export default function Trivia() {
  const navigate = useNavigate()

  // Phase
  const [phase, setPhase]             = useState<TriviaPhase>('title')
  const [mode, setMode]               = useState<Mode | null>(null)
  const [theme, setTheme]             = useState<Theme | null>(null)
  // Game state
  const [questions, setQuestions]     = useState<Question[]>([])
  const [index, setIndex]             = useState(0)
  const [selected, setSelected]       = useState<number | null>(null)  // -1 = timeout
  const [locked, setLocked]           = useState(false)
  const [score, setScore]             = useState(0)
  const [combo, setCombo]             = useState(0)
  const [maxCombo, setMaxCombo]       = useState(0)
  const [timeLeft, setTimeLeft]       = useState(TIMER_SECONDS)
  const [correctCount, setCorrectCount] = useState(0)
  const [answers, setAnswers]         = useState<AnswerResult[]>([])
  const [floatScore, setFloatScore]   = useState<FloatScore | null>(null)
  // Result animation state
  const [displayScore, setDisplayScore] = useState(0)
  const [accuracyWidth, setAccuracyWidth] = useState(0)

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // Confetti items (stable per session)
  const confettiItems = useMemo(() =>
    Array.from({ length: 30 }, (_, i) => ({
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 1.8}s`,
      duration: `${2.2 + Math.random() * 1.5}s`,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      reverse: i % 2 !== 0,
    }))
  , []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Timer ──────────────────────────────────────────────────────────────

  useEffect(() => {
    if (phase !== 'playing' || mode !== 'timed' || locked) {
      if (timerRef.current !== null) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
      return
    }
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => Math.max(0, prev - 1))
    }, 1000)
    return () => {
      if (timerRef.current !== null) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }, [phase, mode, locked])

  // Timeout detection
  useEffect(() => {
    if (phase !== 'playing' || mode !== 'timed' || locked || timeLeft > 0) return
    setLocked(true)
    setSelected(-1)
    setCombo(0)
    setAnswers(prev => [...prev, 'timeout'])
  }, [phase, mode, locked, timeLeft])

  // Advance to next question after answer is locked
  useEffect(() => {
    if (!locked) return
    const t = setTimeout(() => {
      setIndex(prevIdx => {
        if (prevIdx + 1 >= TOTAL_QUESTIONS) {
          setPhase('result')
          return prevIdx
        }
        setSelected(null)
        setLocked(false)
        setFloatScore(null)
        if (mode === 'timed') setTimeLeft(TIMER_SECONDS)
        return prevIdx + 1
      })
    }, 1500)
    return () => clearTimeout(t)
  }, [locked, mode])

  // Result: score counter
  useEffect(() => {
    if (phase !== 'result') return
    setDisplayScore(0)
    const target = score
    const step = Math.max(1, Math.ceil(target / 50))
    const t = setInterval(() => {
      setDisplayScore(prev => {
        const next = Math.min(prev + step, target)
        if (next >= target) clearInterval(t)
        return next
      })
    }, 20)
    return () => clearInterval(t)
  }, [phase, score])

  // Result: accuracy bar
  useEffect(() => {
    if (phase !== 'result') return
    const t = setTimeout(() => {
      setAccuracyWidth(correctCount / TOTAL_QUESTIONS * 100)
    }, 700)
    return () => clearTimeout(t)
  }, [phase, correctCount])

  // ── Handlers ────────────────────────────────────────────────────────────

  const handleAnswer = (optIndex: number) => {
    if (locked) return
    const q = questions[index]
    const isCorrect = optIndex === q.correct

    setSelected(optIndex)
    setLocked(true)
    setAnswers(prev => [...prev, isCorrect ? 'correct' : 'wrong'])

    if (isCorrect) {
      const speedBonus = mode === 'timed' ? Math.floor(timeLeft / TIMER_SECONDS * 50) : 0
      const comboBonus = combo >= 2 ? 10 : 0
      const points = 100 + speedBonus + comboBonus
      setScore(prev => prev + points)
      setCorrectCount(prev => prev + 1)
      setCombo(prev => {
        const n = prev + 1
        setMaxCombo(mc => Math.max(mc, n))
        return n
      })
      setFloatScore({ text: `+${points}`, key: Date.now() })
    } else {
      setCombo(0)
    }
  }

  const startGame = (selectedTheme: Theme) => {
    const qs = getQuestions(selectedTheme)
    setTheme(selectedTheme)
    setQuestions(qs)
    setIndex(0)
    setSelected(null)
    setLocked(false)
    setScore(0)
    setCombo(0)
    setMaxCombo(0)
    setTimeLeft(TIMER_SECONDS)
    setCorrectCount(0)
    setAnswers([])
    setFloatScore(null)
    setDisplayScore(0)
    setAccuracyWidth(0)
    setPhase('playing')
  }

  const handleSelectMode = (m: Mode) => {
    setMode(m)
    setPhase('theme-select')
  }

  const handleRestart = () => {
    setMode(null)
    setTheme(null)
    setQuestions([])
    setIndex(0)
    setSelected(null)
    setLocked(false)
    setScore(0)
    setCombo(0)
    setMaxCombo(0)
    setTimeLeft(TIMER_SECONDS)
    setCorrectCount(0)
    setAnswers([])
    setFloatScore(null)
    setDisplayScore(0)
    setAccuracyWidth(0)
    setPhase('mode-select')
  }

  // ── Computed ─────────────────────────────────────────────────────────────

  const currentQuestion = questions[index] ?? null
  const rank = getRankInfo(correctCount, mode, answers)
  const showConfetti = correctCount >= 8

  const getOptClass = (i: number): string => {
    if (!locked || currentQuestion === null) return 'tq-opt'
    const isCorrect = i === currentQuestion.correct
    const isSelected = i === selected
    if (isCorrect && isSelected)  return 'tq-opt tq-opt--correct'
    if (isCorrect && !isSelected) return 'tq-opt tq-opt--reveal'
    if (!isCorrect && isSelected && selected !== -1) return 'tq-opt tq-opt--wrong'
    return 'tq-opt tq-opt--dim'
  }

  // ── Render ───────────────────────────────────────────────────────────────

  return (
    <div className="trivia-root">
      <button className="tq-back-btn" onClick={() => navigate('/')}>← 首頁</button>

      {/* ── Title ── */}
      {phase === 'title' && (
        <div className="tq-title-screen">
          <div className="tq-title-deco">Knowledge Quiz</div>
          <div className="tq-title-main">博學問答</div>
          <div className="tq-title-sub">知識就是力量</div>
          <div className="tq-title-divider" />
          <p className="tq-title-desc">
            四大主題 × 十道精選題目。限時挑戰速度獎勵，悠閒模式從容作答——答題贏取最高榮耀，問鼎曠世奇才。
          </p>
          <button className="tq-btn-primary" onClick={() => setPhase('mode-select')}>
            開始挑戰
          </button>
          <div className="tq-title-version">v1.0 · 博學問答</div>
        </div>
      )}

      {/* ── Mode Select ── */}
      {phase === 'mode-select' && (
        <div className="tq-mode-screen">
          <div className="tq-screen-eyebrow">Step 1 of 2</div>
          <div className="tq-screen-heading">選擇模式</div>
          <p className="tq-screen-sub">你想要什麼樣的挑戰？</p>
          <div className="tq-mode-grid">
            <button className="tq-mode-card" onClick={() => handleSelectMode('timed')}>
              <span className="tq-mode-icon">⏱</span>
              <div className="tq-mode-name">限時模式</div>
              <p className="tq-mode-desc">每題 15 秒倒數。答得越快，額外獲得速度加分。考驗你的反應與積累。</p>
              <span className="tq-mode-bonus">速度加分最高 +50</span>
            </button>
            <button className="tq-mode-card" onClick={() => handleSelectMode('relaxed')}>
              <span className="tq-mode-icon">☕</span>
              <div className="tq-mode-name">悠閒模式</div>
              <p className="tq-mode-desc">無時間限制，從容思考，享受知識的樂趣。適合想認真回想答案的玩家。</p>
              <span className="tq-mode-bonus">無壓力，隨心作答</span>
            </button>
          </div>
        </div>
      )}

      {/* ── Theme Select ── */}
      {phase === 'theme-select' && (
        <div className="tq-theme-screen">
          <div className="tq-screen-eyebrow">Step 2 of 2</div>
          <div className="tq-screen-heading">選擇主題</div>
          <p className="tq-screen-sub">
            {mode === 'timed' ? '⏱ 限時模式' : '☕ 悠閒模式'} · 共 10 題
          </p>
          <div className="tq-theme-grid">
            <button className="tq-theme-card" onClick={() => startGame('history')}>
              <span className="tq-theme-icon">📜</span>
              <div className="tq-theme-name">歷史</div>
              <div className="tq-theme-hint">中國朝代 · 世界史事 · 重大事件</div>
            </button>
            <button className="tq-theme-card" onClick={() => startGame('science')}>
              <span className="tq-theme-icon">🔬</span>
              <div className="tq-theme-name">科學</div>
              <div className="tq-theme-hint">物理 · 化學 · 生物基礎常識</div>
            </button>
            <button className="tq-theme-card" onClick={() => startGame('geography')}>
              <span className="tq-theme-icon">🌏</span>
              <div className="tq-theme-name">地理</div>
              <div className="tq-theme-hint">國家首都 · 地形山脈 · 海洋河流</div>
            </button>
            <button className="tq-theme-card" onClick={() => startGame('literature')}>
              <span className="tq-theme-icon">📖</span>
              <div className="tq-theme-name">文學</div>
              <div className="tq-theme-hint">古典詩詞 · 中外名著 · 文壇故事</div>
            </button>
            <button className="tq-theme-card tq-theme-card--mixed" onClick={() => startGame('mixed')}>
              <span className="tq-theme-icon">🎲</span>
              <div>
                <div className="tq-theme-name">綜合</div>
                <div className="tq-theme-hint">四大主題隨機混合 · 考驗全方位知識</div>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* ── Playing ── */}
      {phase === 'playing' && currentQuestion && (
        <div className="tq-playing">
          {/* Header */}
          <div className="tq-play-header">
            <div className="tq-play-progress">
              <span className="tq-play-qnum">第 {index + 1} / {TOTAL_QUESTIONS} 題</span>
              <div className="tq-progress-dots">
                {answers.map((a, i) => (
                  <span key={i} className={`tq-dot tq-dot--${a}`} />
                ))}
                {Array.from({ length: TOTAL_QUESTIONS - answers.length }).map((_, i) => (
                  <span key={`e${i}`} className="tq-dot" />
                ))}
              </div>
            </div>
            <div className="tq-play-score">
              <span className="tq-score-label">得分&nbsp;</span>
              <span className="tq-score-val">{score}</span>
            </div>
            {combo >= 3 && (
              <div key={combo} className="tq-combo-badge">🔥 {combo} 連勝</div>
            )}
          </div>

          {/* Timer bar */}
          {mode === 'timed' ? (
            <div className="tq-timer-track">
              <div
                className={`tq-timer-fill${timeLeft <= 4 ? ' tq-timer--danger' : ''}`}
                style={{
                  width: `${timeLeft / TIMER_SECONDS * 100}%`,
                  transition: locked ? 'none' : 'width 0.9s linear',
                }}
              />
            </div>
          ) : (
            <div className="tq-no-timer-spacer" />
          )}

          {/* Question */}
          <div className="tq-question-area">
            <div className="tq-theme-label">
              {theme === 'mixed'
                ? `綜合 · ${THEME_LABELS[currentQuestion.theme]}`
                : THEME_LABELS[currentQuestion.theme]}
            </div>
            <div className="tq-question-text">{currentQuestion.text}</div>
            {floatScore && (
              <div key={floatScore.key} className="tq-float-score">{floatScore.text}</div>
            )}
          </div>

          {/* Options */}
          <div className="tq-options">
            {currentQuestion.options.map((opt, i) => (
              <button
                key={`${index}-${i}`}
                className={getOptClass(i)}
                onClick={() => handleAnswer(i)}
                disabled={locked}
              >
                <span className="tq-opt-letter">{OPTION_LETTERS[i]}</span>
                <span className="tq-opt-text">{opt}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Result ── */}
      {phase === 'result' && (
        <div className="tq-result">
          {/* Confetti */}
          {showConfetti && confettiItems.map((c, i) => (
            <div
              key={i}
              className="tq-confetti"
              style={{
                left: c.left,
                background: c.color,
                animationName: c.reverse ? 'tq-confetti-fall-r' : 'tq-confetti-fall',
                animationDuration: c.duration,
                animationDelay: c.delay,
              }}
            />
          ))}

          <div className="tq-result-content">
            {/* Rank badge */}
            <div className={`tq-rank-badge ${rank.colorClass}`}>
              <div className={`tq-rank-title${rank.isRainbow ? ' tq-rainbow' : ''}`}>
                {rank.title}
              </div>
            </div>

            {/* Stars */}
            <div className="tq-stars">
              {Array.from({ length: 3 }, (_, i) => (
                <span
                  key={i}
                  className={`tq-star ${i < rank.stars ? 'tq-star--lit' : 'tq-star--dim'}`}
                  style={{ animationDelay: `${0.55 + i * 0.28}s` }}
                >
                  ★
                </span>
              ))}
            </div>

            {/* Score counter */}
            <div className="tq-result-score">
              <div key={displayScore} className="tq-result-score-val">{displayScore}</div>
              <div className="tq-result-score-label">總得分</div>
            </div>

            {/* Stats */}
            <div className="tq-result-stats">
              <div className="tq-stat">
                <div className="tq-stat-val">{correctCount} / {TOTAL_QUESTIONS}</div>
                <div className="tq-stat-label">答對題數</div>
              </div>
              <div className="tq-stat">
                <div className="tq-stat-val">{Math.round(correctCount / TOTAL_QUESTIONS * 100)}%</div>
                <div className="tq-stat-label">正確率</div>
              </div>
              {maxCombo >= 3 && (
                <div className="tq-stat">
                  <div className="tq-stat-val">🔥 {maxCombo}</div>
                  <div className="tq-stat-label">最高連勝</div>
                </div>
              )}
              {mode === 'timed' && (
                <div className="tq-stat">
                  <div className="tq-stat-val">⏱</div>
                  <div className="tq-stat-label">限時模式</div>
                </div>
              )}
            </div>

            {/* Accuracy bar */}
            <div className="tq-accuracy-track">
              <div className="tq-accuracy-fill" style={{ width: `${accuracyWidth}%` }} />
            </div>

            {/* Actions */}
            <div className="tq-result-actions">
              <button className="tq-btn-primary" onClick={handleRestart}>再玩一次</button>
              <button className="tq-btn-secondary" onClick={() => navigate('/')}>返回首頁</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
