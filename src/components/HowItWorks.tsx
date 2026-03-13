import { useLanguage } from '../context/LanguageContext'
import { translations } from '../data/translations'
import type { Lang } from '../data/translations'
import styles from './HowItWorks.module.css'

export function HowItWorks() {
  const { lang } = useLanguage()
  const tr = translations[lang as Lang].howItWorks
  return (
    <section className={styles.section}>
      <p className={styles.subtitle}>{tr.subtitle}</p>
      <h2 className={styles.title}>{tr.title}</h2>
      <p className={styles.tagline}>{tr.tagline}</p>
      <div className={styles.cards}>
        {tr.steps.map((step, i) => (
          <article key={i} className={styles.card}>
            <span className={styles.number}>{String(i + 1).padStart(2, '0')}</span>
            <h3 className={styles.cardTitle}>{step.title}</h3>
            <p className={styles.cardDesc}>{step.description}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
