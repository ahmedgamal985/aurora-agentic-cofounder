import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import { GRANTS_LIST, type GrantItem, type GrantType } from '../data/grantsDemo'
import layoutStyles from './CommandCenter.module.css'
import styles from './FundingOpportunities.module.css'

const STORAGE_KEY = 'aurora-funding-opportunities'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

type GuideState = { grants: string; competitions: string; support: string }

function loadSaved(): GuideState {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return { grants: '', competitions: '', support: '' }
}

const TYPE_LABELS: Record<GrantType, string> = {
  grant: 'Grant',
  competition: 'Competition',
  support: 'Support program',
}

export function FundingOpportunities() {
  const startup = useStartupContext()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [filterType, setFilterType] = useState<GrantType | 'all'>('all')
  const [contextInput, setContextInput] = useState('')
  const [guide, setGuide] = useState<GuideState>(loadSaved)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [showAiSection, setShowAiSection] = useState(false)

  const filteredGrants =
    filterType === 'all'
      ? GRANTS_LIST
      : GRANTS_LIST.filter((g) => g.type === filterType)

  useEffect(() => {
    try {
      if (guide.grants || guide.competitions || guide.support) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(guide))
      }
    } catch (_) {}
  }, [guide])

  const handleGenerate = useCallback(async () => {
    setError(null)
    setLoading(true)
    setRevealed(false)
    try {
      const sections = await generateFoundationTool(
        'funding-opportunities-guide',
        startup.toPayload(),
        contextInput.trim() || undefined
      )
      const next: GuideState = {
        grants: sections.find((s) => s.id === 'grants')?.content || '',
        competitions: sections.find((s) => s.id === 'competitions')?.content || '',
        support: sections.find((s) => s.id === 'support')?.content || '',
      }
      setGuide(next)
      requestAnimationFrame(() => setRevealed(true))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to generate guide')
    } finally {
      setLoading(false)
    }
  }, [contextInput, startup])

  const hasGuide = !!(guide.grants || guide.competitions || guide.support)

  const sidebarNav = (
    <>
      <div className={layoutStyles.navGroup}>
        <div className={layoutStyles.navGroupTitle}>OVERVIEW</div>
        <Link to="/demo" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
          <span className={layoutStyles.navItemIcon}>00</span>
          <span>Command Center</span>
          <span className={layoutStyles.navItemAr}>مركز القيادة</span>
        </Link>
      </div>
      <div className={layoutStyles.navGroup}>
        <div className={layoutStyles.navGroupTitle}>BUILD</div>
        {SIDEBAR_SECTIONS.slice(0, 4).map((s) => (
          <Link key={s.id} to={s.id === '01' ? '/demo/foundation' : s.id === '02' ? '/demo/plan' : s.id === '03' ? '/demo/launch' : '/demo/grow'} className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
            <span className={layoutStyles.navItemNum}>{s.id}</span>
            <span>{s.title}</span>
            <span className={layoutStyles.navItemAr}>{s.titleAr}</span>
          </Link>
        ))}
      </div>
      <div className={layoutStyles.navGroup}>
        <div className={layoutStyles.navGroupTitle}>MANAGE</div>
        <Link to="/demo/financials" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
          <span className={layoutStyles.navItemNum}>05</span>
          <span>Financials</span>
          <span className={layoutStyles.navItemAr}>الأرقام</span>
        </Link>
      </div>
      <div className={layoutStyles.navGroup}>
        <div className={layoutStyles.navGroupTitle}>WOMEN FOUNDERS</div>
        <Link to="/demo/women-founders" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>Hub</Link>
        <Link to="/demo/women-founders/community" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>Community</Link>
        <Link to="/demo/women-founders/mentor-matching" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>Mentor Matching</Link>
        <Link to="/demo/women-founders/funding" className={layoutStyles.navItemActive} onClick={() => setSidebarOpen(false)}>Funding</Link>
      </div>
    </>
  )

  return (
    <div className={layoutStyles.layout}>
      <button type="button" className={layoutStyles.menuToggle} onClick={() => setSidebarOpen((o) => !o)} aria-label={sidebarOpen ? 'Close menu' : 'Open menu'} aria-expanded={sidebarOpen}>
        <span className={layoutStyles.menuToggleBar} />
        <span className={layoutStyles.menuToggleBar} />
        <span className={layoutStyles.menuToggleBar} />
      </button>
      <div className={layoutStyles.sidebarBackdrop} data-open={sidebarOpen} onClick={() => setSidebarOpen(false)} aria-hidden="true" />
      <aside className={layoutStyles.sidebar} data-open={sidebarOpen}>
        <SidebarProjectHeader layoutStyles={layoutStyles} />
        <SidebarSearch layoutStyles={layoutStyles} onSelect={() => setSidebarOpen(false)} />
        <nav className={layoutStyles.nav}>{sidebarNav}</nav>
        <SidebarUserBlock layoutStyles={layoutStyles} />
      </aside>
      <main className={layoutStyles.main}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link to="/demo" className={styles.breadcrumbLink}>Dashboard</Link>
          <span className={styles.breadcrumbSep}>/</span>
          <Link to="/demo/women-founders" className={styles.breadcrumbLink}>Women Founders</Link>
          <span className={styles.breadcrumbSep}>/</span>
          <span>Funding Opportunities</span>
        </nav>
        <header className={styles.pageHeader}>
          <h1 className={styles.pageTitle}>Funding Opportunities</h1>
          <p className={styles.pageTitleAr}>منح · مسابقات · برامج دعم — منظمة ومرتبة</p>
          <p className={styles.pageDesc}>Real grants, competitions, and support programs for women founders. Filter by type. Links to official sources. Use AI below for a personalized guide.</p>
        </header>

        {error && <AiErrorBar message={error} />}

        <div className={styles.filters}>
          <span className={styles.filterLabel}>Type:</span>
          {(['all', 'grant', 'competition', 'support'] as const).map((t) => (
            <button
              key={t}
              type="button"
              className={filterType === t ? styles.filterBtnActive : styles.filterBtn}
              onClick={() => setFilterType(t)}
            >
              {t === 'all' ? 'All' : TYPE_LABELS[t as GrantType]}
            </button>
          ))}
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.grantsTable}>
            <thead>
              <tr>
                <th>Program</th>
                <th>Amount / Offer</th>
                <th>Deadline</th>
                <th>Region</th>
                <th>Type</th>
                <th>Link</th>
              </tr>
            </thead>
            <tbody>
              {filteredGrants.map((g) => (
                <tr key={g.id}>
                  <td>
                    <strong className={styles.grantName}>{g.name}</strong>
                    <p className={styles.grantDesc}>{g.description}</p>
                  </td>
                  <td className={styles.cellAmount}>{g.amount}</td>
                  <td className={styles.cellDeadline}>{g.deadline}</td>
                  <td className={styles.cellRegion}>{g.region}</td>
                  <td>
                    <span className={styles.typeBadge} data-type={g.type}>
                      {TYPE_LABELS[g.type]}
                    </span>
                  </td>
                  <td>
                    <a href={g.link} target="_blank" rel="noopener noreferrer" className={styles.link}>
                      Apply / Info →
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={styles.cardsMobile}>
          {filteredGrants.map((g) => (
            <GrantCard key={g.id} grant={g} />
          ))}
        </div>

        <section className={styles.aiSection}>
          <button
            type="button"
            className={styles.aiSectionToggle}
            onClick={() => setShowAiSection((v) => !v)}
            aria-expanded={showAiSection}
          >
            {showAiSection ? '−' : '+'} Get personalized AI guide (grants, competitions, support)
          </button>
          {showAiSection && (
            <div className={styles.aiSectionContent}>
              <p className={styles.hint}>Share your context (sector, stage, country) — AI builds a tailored guide. Saved locally.</p>
              <textarea
                className={styles.textarea}
                value={contextInput}
                onChange={(e) => setContextInput(e.target.value)}
                placeholder="e.g. EdTech, pre-seed, Saudi Arabia"
                rows={2}
              />
              <button type="button" className={styles.btn} onClick={handleGenerate} disabled={loading}>
                {loading ? 'Generating…' : 'Generate funding guide with AI'}
              </button>
              {hasGuide && (
                <div className={styles.guideCards}>
                  <article className={`${styles.card} ${revealed ? styles.cardRevealed : ''}`}>
                    <h3 className={styles.cardTitle}>Grants</h3>
                    <div className={styles.cardContent}>{guide.grants || '—'}</div>
                  </article>
                  <article className={`${styles.card} ${revealed ? styles.cardRevealed : ''}`} style={{ animationDelay: '80ms' }}>
                    <h3 className={styles.cardTitle}>Competitions</h3>
                    <div className={styles.cardContent}>{guide.competitions || '—'}</div>
                  </article>
                  <article className={`${styles.card} ${revealed ? styles.cardRevealed : ''}`} style={{ animationDelay: '160ms' }}>
                    <h3 className={styles.cardTitle}>Support programs</h3>
                    <div className={styles.cardContent}>{guide.support || '—'}</div>
                  </article>
                </div>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

function GrantCard({ grant }: { grant: GrantItem }) {
  return (
    <article className={styles.grantCard}>
      <div className={styles.grantCardHeader}>
        <h3 className={styles.grantCardName}>{grant.name}</h3>
        <span className={styles.typeBadge} data-type={grant.type}>
          {TYPE_LABELS[grant.type]}
        </span>
      </div>
      <p className={styles.grantCardDesc}>{grant.description}</p>
      <dl className={styles.grantCardMeta}>
        <dt>Amount</dt>
        <dd>{grant.amount}</dd>
        <dt>Deadline</dt>
        <dd>{grant.deadline}</dd>
        <dt>Region</dt>
        <dd>{grant.region}</dd>
      </dl>
      <a href={grant.link} target="_blank" rel="noopener noreferrer" className={styles.grantCardLink}>
        Apply / Info →
      </a>
    </article>
  )
}
