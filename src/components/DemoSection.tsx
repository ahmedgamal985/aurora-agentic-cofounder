import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { translations } from '../data/translations'
import type { Lang } from '../data/translations'
import styles from './DemoSection.module.css'

export function DemoSection() {
  const { lang, toggleLang } = useLanguage()
  const tr = translations[lang as Lang].demoSection

  return (
    <section className={styles.section} id="demo">
      <div className={styles.left}>
        <p className={styles.subtitle}>{tr.subtitle}</p>
        <h2 className={styles.title}>
          {tr.title} <span className={styles.highlight}>{tr.titleHighlight}</span>
        </h2>
        <p className={styles.desc}>{tr.desc}</p>
        <Link to="/demo" className={styles.cta}>
          {tr.cta}
        </Link>
      </div>
      <div className={styles.right}>
        <div className={styles.window}>
          <div className={styles.windowDots}>
            <span /><span /><span />
          </div>
          <p className={styles.windowUrl}>AuroraAgenticCoFounder/demo</p>
          <div className={styles.readiness}>
            <div className={styles.circle}>
              <span className={styles.percent}>72%</span>
            </div>
            <div className={styles.readinessText}>
              <strong>{tr.readinessScore}</strong>
              <span>{tr.cloudFlow}</span>
            </div>
          </div>
          <ul className={styles.progressList}>
            <li><span className={styles.done}>✓</span> {tr.progressList[0].label} <span className={styles.meta}>{tr.progressList[0].meta}</span></li>
            <li><span className={styles.done}>✓</span> {tr.progressList[1].label} <span className={styles.meta}>{tr.progressList[1].meta}</span></li>
            <li><span className={styles.inProgress}>•</span> {tr.progressList[2].label} <span className={styles.meta}>{tr.progressList[2].meta}</span></li>
            <li><span className={styles.pending}>◦</span> {tr.progressList[3].label} <span className={styles.meta}>{tr.progressList[3].meta}</span></li>
          </ul>
          <a href="#cta" className={styles.deckBtn}>{tr.generateDeck}</a>
        </div>
        <div className={styles.options}>
          <label className={styles.option}>
            <input type="checkbox" />
            <span>{tr.option1}</span>
          </label>
          <label className={styles.option}>
            <input type="checkbox" />
            <span>{tr.option2}</span>
          </label>
          <button type="button" className={styles.toggleLang} onClick={toggleLang} aria-label={tr.toggleLang}>
            {tr.toggleLang}
          </button>
        </div>
      </div>
    </section>
  )
}
