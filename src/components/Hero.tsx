import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { project } from '../data/project'
import { useLanguage } from '../context/LanguageContext'
import { translations } from '../data/translations'
import type { Lang } from '../data/translations'
import styles from './Hero.module.css'

const TYPING_MS = 55
const ERASING_MS = 35
const PAUSE_AFTER_TYPING_MS = 2200
const PAUSE_AFTER_ERASING_MS = 400

export function Hero() {
  const { lang } = useLanguage()
  const rotatingSentences = translations[lang as Lang].hero.rotating
  const [sentenceIndex, setSentenceIndex] = useState(0)
  const [displayText, setDisplayText] = useState('')
  const [phase, setPhase] = useState<'typing' | 'pause' | 'erasing'>('typing')

  const currentSentence = rotatingSentences[sentenceIndex]

  useEffect(() => {
    if (phase === 'typing') {
      if (displayText.length < currentSentence.length) {
        const t = setTimeout(() => {
          setDisplayText(currentSentence.slice(0, displayText.length + 1))
        }, TYPING_MS)
        return () => clearTimeout(t)
      }
      setPhase('pause')
      return
    }

    if (phase === 'pause') {
      const t = setTimeout(() => setPhase('erasing'), PAUSE_AFTER_TYPING_MS)
      return () => clearTimeout(t)
    }

    if (phase === 'erasing') {
      if (displayText.length > 0) {
        const t = setTimeout(() => {
          setDisplayText((prev) => prev.slice(0, -1))
        }, ERASING_MS)
        return () => clearTimeout(t)
      }
      const t = setTimeout(() => {
        setSentenceIndex((i) => (i + 1) % rotatingSentences.length)
        setPhase('typing')
      }, PAUSE_AFTER_ERASING_MS)
      return () => clearTimeout(t)
    }
  }, [phase, displayText, currentSentence, rotatingSentences.length])

  const tr = translations[lang as Lang].hero
  return (
    <section className={styles.hero} id="hero">
      <div className={styles.searchWrap} role="search">
        <span className={styles.searchDisplay}>
          <span className={styles.searchText}>{displayText}</span>
          <span className={styles.cursor} aria-hidden>|</span>
        </span>
      </div>
      <h1 className={styles.headline}>
        <span className={styles.line1}>{tr.line1}</span>
        <span className={styles.line2}>{tr.line2}</span>
      </h1>
      <p className={styles.tagline}>{tr.tagline}</p>
      <div className={styles.ctaRow}>
        <Link to="/start" className={styles.ctaPrimary}>{tr.ctaPrimary}</Link>
        <Link to="/demo" className={styles.ctaSecondary}>
          <span className={styles.demoIcon} aria-hidden />
          {tr.ctaSecondary}
        </Link>
      </div>
      <div className={styles.featuresBar}>
        {project.keyFeatures.map((feature) => (
          <span key={feature} className={styles.featurePill}>
            {feature}
          </span>
        ))}
      </div>
    </section>
  )
}
