import { Link } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'
import { translations } from '../data/translations'
import type { Lang } from '../data/translations'
import styles from './Header.module.css'

export function Header() {
  const { lang } = useLanguage()
  const tr = translations[lang as Lang].header
  return (
    <header className={styles.header}>
      <Link to="/" className={styles.logo}>
        <span className={styles.logoText}>Aurora Agentic Co-Founder</span>
        <span className={styles.logoDot} aria-hidden />
        <span className={styles.proBadge}>PRO</span>
      </Link>
      <nav className={styles.nav}>
        <a href="#features">{tr.features}</a>
        <a href="#pricing">{tr.pricing}</a>
        <a href="#faq">{tr.faq}</a>
        <Link to="/demo" className={styles.exploreDemo}>
          <span className={styles.demoDot} aria-hidden />
          {tr.exploreDemo}
        </Link>
      </nav>
      <a href="#cta" className={styles.cta}>
        {tr.startFree}
      </a>
    </header>
  )
}
