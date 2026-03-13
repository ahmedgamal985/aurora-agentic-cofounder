import { project } from '../data/project'
import { useLanguage } from '../context/LanguageContext'
import { translations } from '../data/translations'
import type { Lang } from '../data/translations'
import styles from './Testimonials.module.css'

export function Testimonials() {
  const { lang } = useLanguage()
  const tr = translations[lang as Lang].testimonials
  return (
    <section className={styles.section}>
      <p className={styles.subtitle}>// {tr.subtitle}</p>
      <h2 className={styles.title}>{tr.title}</h2>
      <p className={styles.tagline}>Real founders worldwide. Real results.</p>
      <div className={styles.cards}>
        {project.testimonials.map((t) => (
          <article key={t.author} className={styles.card}>
            <div className={styles.stars}>
              {Array.from({ length: t.rating }).map((_, i) => (
                <span key={i} className={styles.star} aria-hidden>★</span>
              ))}
            </div>
            <blockquote className={styles.quote}>{t.quote}</blockquote>
            <div className={styles.author}>
              <span className={styles.avatar} style={{ backgroundColor: `hsl(${(t.avatarLetter.charCodeAt(0) * 37) % 360}, 50%, 40%)` }}>
                {t.avatarLetter}
              </span>
              <div>
                <span className={styles.name}>{t.author}</span>
                <span className={styles.meta}>{t.companyType} · {t.location.split(',')[0]} {t.location.includes('Saudi') ? 'SA' : t.location.includes('UAE') ? 'AE' : t.location.includes('Egypt') ? 'EG' : ''}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
