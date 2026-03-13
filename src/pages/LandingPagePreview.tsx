/**
 * Live landing page built from Landing Page Brief + Dashboard context.
 * Reads stored brief (aurora-tool-data-landing-brief) and StartupContext.
 */
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStartupContext } from '../context/StartupContext'
import styles from './LandingPagePreview.module.css'

const STORAGE_KEY = 'aurora-tool-data-landing-brief'

function loadBrief(): Record<string, string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed
  } catch {
    /* ignore */
  }
  return {}
}

export function LandingPagePreview() {
  const { name, oneLiner } = useStartupContext()
  const [brief, setBrief] = useState<Record<string, string>>({})

  useEffect(() => {
    setBrief(loadBrief())
  }, [])

  const hero = (brief.heroSection ?? '').trim()
  const problem = (brief.problemSection ?? '').trim()
  const solution = (brief.solutionSection ?? '').trim()
  const social = (brief.socialProof ?? '').trim()
  const pricing = (brief.pricingSection ?? '').trim()
  const conversion = (brief.conversionStrategy ?? '').trim()
  const hasAny = hero || problem || solution || social || pricing || conversion
  const projectName = (name || 'Aurora Agentic Co-Founder').trim()
  const tagline = (oneLiner || 'Meet Your Agentic AI Co-Founder').trim()

  return (
    <div className={styles.page}>
      <header className={styles.nav}>
        <div className={styles.navInner}>
          <span className={styles.logo}>{projectName}</span>
          <Link to="/demo/launch/landing-brief" className={styles.backBrief}>
            ← Edit Brief
          </Link>
        </div>
      </header>

      {!hasAny ? (
        <main className={styles.empty}>
          <p className={styles.emptyTitle}>No landing brief yet</p>
          <p className={styles.emptyText}>Generate your Landing Page Brief first, then come back to see your page here.</p>
          <Link to="/demo/launch/landing-brief" className={styles.emptyBtn}>Go to Landing Page Brief →</Link>
        </main>
      ) : (
        <main className={styles.main}>
          <section className={styles.hero}>
            <h1 className={styles.heroHeadline}>
              {hero || projectName}
            </h1>
            <p className={styles.heroSubheadline}>{tagline}</p>
            <div className={styles.heroCta}>
              <a href="/demo" className={styles.ctaPrimary}>Start Free →</a>
              <a href="/demo" className={styles.ctaSecondary}>Watch Demo</a>
            </div>
          </section>

          {problem && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>The Problem</h2>
              <div className={styles.sectionContent}>{problem.split(/\n/).map((line, i) => (line.trim() ? <p key={i}>{line.trim()}</p> : null))}</div>
            </section>
          )}

          {solution && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>The Solution</h2>
              <div className={styles.sectionContent}>{solution.split(/\n/).map((line, i) => (line.trim() ? <p key={i}>{line.trim()}</p> : null))}</div>
            </section>
          )}

          {social && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Social Proof</h2>
              <div className={styles.sectionContent}>{social.split(/\n/).map((line, i) => (line.trim() ? <p key={i}>{line.trim()}</p> : null))}</div>
            </section>
          )}

          {pricing && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Pricing</h2>
              <div className={styles.sectionContent}>{pricing.split(/\n/).map((line, i) => (line.trim() ? <p key={i}>{line.trim()}</p> : null))}</div>
            </section>
          )}

          {conversion && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Conversion</h2>
              <div className={styles.sectionContent}>{conversion.split(/\n/).map((line, i) => (line.trim() ? <p key={i}>{line.trim()}</p> : null))}</div>
            </section>
          )}

          <footer className={styles.footer}>
            <div className={styles.footerInner}>
              <p className={styles.footerBrand}>{projectName}</p>
              <p className={styles.footerTagline}>{tagline}</p>
              <Link to="/demo" className={styles.footerCta}>Start Free →</Link>
              <Link to="/demo/launch/landing-brief" className={styles.footerBack}>← Back to Brief</Link>
            </div>
          </footer>
        </main>
      )}
    </div>
  )
}
