import { useState, useEffect, useRef } from 'react'
import { storySegments } from '../data/story'

interface Props {
  playerName: string
  onFinish: () => void
}

const CHAPTERS = ['序章　師父失蹤', '第一節　決定', '第二節　青溪鎮', '第三節　踏上江湖']

export default function StoryIntro({ playerName, onFinish }: Props) {
  const [segIdx, setSegIdx] = useState(0)
  const [displayed, setDisplayed] = useState('')
  const [done, setDone] = useState(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const iRef = useRef(0)

  const currentText = storySegments[segIdx]?.replace(/林逸風/g, playerName) ?? ''

  useEffect(() => {
    setDisplayed('')
    setDone(false)
    iRef.current = 0

    const tick = () => {
      iRef.current += 1
      setDisplayed(currentText.slice(0, iRef.current))
      if (iRef.current < currentText.length) {
        timerRef.current = setTimeout(tick, 28)
      } else {
        setDone(true)
      }
    }
    timerRef.current = setTimeout(tick, 28)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [segIdx, currentText])

  const skipToEnd = () => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setDisplayed(currentText)
    setDone(true)
  }

  const handleNext = () => {
    if (!done) {
      skipToEnd()
      return
    }
    if (segIdx < storySegments.length - 1) {
      setSegIdx(s => s + 1)
    } else {
      onFinish()
    }
  }

  return (
    <div className="story-intro">
      <div className="story-container">
        <div className="story-chapter">{CHAPTERS[segIdx]}</div>
        <div className="story-text">
          {displayed}
          {!done && <span className="story-cursor" />}
        </div>
        <div className="story-progress">
          {segIdx + 1} / {storySegments.length}
        </div>
        <div className="story-nav">
          <button className="btn-primary" onClick={handleNext}>
            {!done ? '略過' : segIdx < storySegments.length - 1 ? '繼續 ›' : '踏入江湖 ›'}
          </button>
        </div>
      </div>
    </div>
  )
}
