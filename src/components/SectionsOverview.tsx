import { project } from '../data/project'
import { useLanguage } from '../context/LanguageContext'
import { translations } from '../data/translations'
import type { Lang } from '../data/translations'
import { getSectionIcon } from './SectionIcons'
import styles from './SectionsOverview.module.css'

export function SectionsOverview() {
  const { lang } = useLanguage()
  const tr = translations[lang as Lang].sectionsOverview
  return (
    <section className={styles.section} id="features">
      <div className={styles.scrollWrap}>
        <p className={styles.hint}>{tr.hint}</p>
        <div className={styles.cards}>
          {project.sections.map((sec) => {
            const Icon = getSectionIcon(sec.id)
            const secTr = tr.sections[sec.id as keyof typeof tr.sections]
            const title = secTr?.title ?? sec.title
            const description = secTr?.description ?? sec.description
            return (
              <article key={sec.id} className={styles.card}>
                <div className={styles.cardHeader}>
                  <Icon />
                  <span className={styles.toolCount}>{sec.toolCount} {tr.tools}</span>
                </div>
                <p className={styles.sectionLabel}>{tr.sectionLabel} {sec.id}</p>
                <h3 className={styles.title}>{title}</h3>
                <p className={styles.desc}>{description}</p>
                <div className={styles.tools}>
                  {sec.keyTools.map((tool) => (
                    <span key={tool} className={styles.toolTag}>
                      {tool}
                    </span>
                  ))}
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
