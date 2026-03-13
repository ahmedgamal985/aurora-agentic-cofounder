import { Link } from 'react-router-dom'
import { project } from '../data/project'
import { useLanguage } from '../context/LanguageContext'
import { translations } from '../data/translations'
import type { Lang } from '../data/translations'
import styles from './CtaBlock.module.css'

export function CtaBlock() {
  const { lang } = useLanguage()
  const tr = translations[lang as Lang].ctaBlock
  return (
    <section className={styles.section} id="cta">
      <div className={styles.content}>
        <div className={styles.rocket} aria-hidden>
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M32 16l-6 18H16l12 10-6 18 10-14 10 14-6-18 12-10H38L32 16z" fill="rgba(255,255,255,0.9)" stroke="#f97316" strokeWidth="2" strokeLinejoin="round"/>
          </svg>
        </div>
        <h2 className={styles.title}>
          {tr.title} <span className={styles.highlight}>{tr.titleHighlight}</span>
        </h2>
        <p className={styles.subline}>
          {lang === 'en' ? tr.subline.replace('500+ founders', project.userBase) : tr.subline}
        </p>
        <div className={styles.buttons}>
          <Link to="/start" className={styles.primary}>
            {tr.primary}
          </Link>
          <Link to="/demo" className={styles.secondary}>
            <span className={styles.demoIcon} aria-hidden>◆</span>
            {tr.secondary}
          </Link>
        </div>
        <p className={styles.disclaimer}>{tr.disclaimer}</p>
      </div>
    </section>
  )
}
