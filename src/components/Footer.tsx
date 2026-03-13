import { Link } from 'react-router-dom'
import { project } from '../data/project'
import { useLanguage } from '../context/LanguageContext'
import { translations } from '../data/translations'
import type { Lang } from '../data/translations'
import styles from './Footer.module.css'

export function Footer() {
  const { lang } = useLanguage()
  const tr = translations[lang as Lang].footer
  const sectionsOverview = translations[lang as Lang].sectionsOverview
  const sectionTitles = project.sections.map((s) => {
    const secTr = sectionsOverview.sections[s.id as keyof typeof sectionsOverview.sections]
    return (secTr && 'title' in secTr ? secTr.title : s.title) as string
  })
  return (
    <footer className={styles.footer}>
      <div className={styles.grid}>
        <div className={styles.brand}>
          <Link to="/" className={styles.logo}>{project.domain}</Link>
          <p className={styles.tagline}>{tr.tagline}</p>
          <p className={styles.copyright}>{tr.copyright} {project.domain}</p>
        </div>
        <div className={styles.col}>
          <h4 className={styles.colTitle}>{tr.product}</h4>
          <a href="#features">{tr.features}</a>
          <a href="#pricing">{tr.pricing}</a>
          <Link to="/demo">{tr.demo}</Link>
        </div>
        <div className={styles.col}>
          <h4 className={styles.colTitle}>{tr.sections}</h4>
          {project.sections.map((s, i) => (
            <a key={s.id} href="#features">{sectionTitles[i]}</a>
          ))}
        </div>
        <div className={styles.col}>
          <h4 className={styles.colTitle}>{tr.account}</h4>
          <a href="#cta">{tr.login}</a>
          <a href="#cta">{tr.signUp}</a>
          <a href="#cta">{tr.support}</a>
        </div>
      </div>
      <div className={styles.bottom}>
        <a href="#privacy">{tr.privacy}</a>
        <a href="#terms">{tr.terms}</a>
        <a href="#contact">{tr.contact}</a>
      </div>
    </footer>
  )
}
