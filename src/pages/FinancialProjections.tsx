import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import layoutStyles from './CommandCenter.module.css'
import styles from './FinancialProjections.module.css'

const STORAGE_KEY = 'aurora-tool-data-financial-projections'
const CONTENT_LIMIT = 2000

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

function loadStored(): { content: string } {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) {
      const data = JSON.parse(s) as { content?: string }
      return { content: typeof data.content === 'string' ? data.content : '' }
    }
  } catch (_) {}
  return { content: '' }
}

export function FinancialProjections() {
  const startup = useStartupContext()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [contextInput, setContextInput] = useState('')
  const [content, setContent] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)
  const [cardRevealed, setCardRevealed] = useState(false)

  useEffect(() => {
    const stored = loadStored()
    setContent(stored.content)
  }, [])

  const save = useCallback((value: string) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ content: value }))
    } catch (_) {}
  }, [])

  useEffect(() => {
    save(content)
  }, [content, save])

  const handleGenerateAI = useCallback(async () => {
    setAiError(null)
    setAiLoading(true)
    setCardRevealed(false)
    try {
      const sections = await generateFoundationTool('financial-projections', startup.toPayload(), contextInput.trim() || undefined)
      const contentSection = sections.find((s) => s.id === 'content')
      const nextContent = (contentSection?.content || '').slice(0, CONTENT_LIMIT)
      setContent(nextContent)
      requestAnimationFrame(() => setCardRevealed(true))
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'AI generation failed')
    } finally {
      setAiLoading(false)
    }
  }, [contextInput, startup])

  useEffect(() => {
    if (content.length > 0 && !cardRevealed && !aiLoading) {
      setCardRevealed(true)
    }
  }, [content, cardRevealed, aiLoading])

  const handleDelete = useCallback(() => {
    if (!window.confirm('Clear all Financial Projections content? This cannot be undone.')) return
    setContent('')
    setContextInput('')
    setCardRevealed(false)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch (_) {}
  }, [])

  const copyToClipboard = useCallback(() => {
    if (!content) return
    navigator.clipboard.writeText(content).catch(() => {})
  }, [content])

  const hasContent = content.length > 0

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
        <nav className={layoutStyles.nav}>
          <div className={layoutStyles.navGroup}>
            <div className={layoutStyles.navGroupTitle}>OVERVIEW</div>
            <div className={layoutStyles.navGroupTitleAr}>نظرة عامة</div>
            <Link to="/demo" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
              <span className={layoutStyles.navItemIcon}>00</span>
              <span>Command Center</span>
              <span className={layoutStyles.navItemAr}>مركز القيادة</span>
              <span className={layoutStyles.navItemArrow} aria-hidden>→</span>
            </Link>
          </div>
          <div className={layoutStyles.navGroup}>
            <div className={layoutStyles.navGroupTitle}>BUILD</div>
            <div className={layoutStyles.navGroupTitleAr}>البناء</div>
            {SIDEBAR_SECTIONS.slice(0, 4).map((s) => (
              <Link key={s.id} to={s.id === '01' ? '/demo/foundation' : s.id === '02' ? '/demo/plan' : s.id === '03' ? '/demo/launch' : '/demo/grow'} className={s.id === '02' ? layoutStyles.navItemActive : layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
                <span className={layoutStyles.navItemNum}>{s.id}</span>
                <span>{s.title}</span>
                <span className={layoutStyles.navItemAr}>{s.titleAr}</span>
              </Link>
            ))}
          </div>
          <div className={layoutStyles.navGroup}>
            <div className={layoutStyles.navGroupTitle}>MANAGE</div>
            <div className={layoutStyles.navGroupTitleAr}>الإدارة</div>
            <Link to="/demo/financials" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
              <span className={layoutStyles.navItemNum}>05</span>
              <span>Financials</span>
              <span className={layoutStyles.navItemAr}>الأرقام</span>
            </Link>
          </div>
        </nav>
        <SidebarUserBlock layoutStyles={layoutStyles} />
      </aside>
      <main className={layoutStyles.main}>
        <div className={styles.topBar}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link to="/demo" className={styles.breadcrumbLink}>Dashboard</Link>
            <span className={styles.breadcrumbSep}>/</span>
            <Link to="/demo/plan" className={styles.breadcrumbLink}>Plan</Link>
            <span className={styles.breadcrumbSep}>/</span>
            <span>Financial Projections</span>
          </nav>
          <Link to="/demo/plan" className={styles.backLink} aria-label="Back to Plan">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📈</span>
            <div>
              <h1 className={styles.pageTitle}>Financial Projections</h1>
              <p className={styles.pageTitleAr}>التوقعات المالية</p>
              <p className={styles.pageDesc}>One input below — AI builds your Financial Projections narrative (revenue, costs, growth, targets). Auto-saved. Up to 2000 characters.</p>
            </div>
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.oneInputSection}>
              <label className={styles.oneInputLabel}>Describe your startup and financial situation</label>
              <p className={styles.oneInputHint}>اذكر نموذج الإيرادات، التكاليف، معدلات النمو، أو أي أرقام تعرفها — الـ AI يبني نص التوقعات المالية ويحفظ تلقائياً.</p>
              <textarea className={styles.oneInputTextarea} value={contextInput} onChange={(e) => setContextInput(e.target.value)} placeholder="e.g. B2B SaaS, $49/yr subscription. Main costs: hosting, support. Target 1K users in year 1, 5K in year 2. Break-even at ~800 users." rows={4} />
              <div className={styles.oneInputActions}>
                <button type="button" className={styles.generateAllBtn} onClick={handleGenerateAI} disabled={aiLoading}>
                  {aiLoading ? 'Generating…' : 'Generate Financial Projections with AI ✦'}
                </button>
                {hasContent && <span className={styles.savedBadge}>Saved</span>}
                <button type="button" className={styles.deleteBtn} onClick={handleDelete} title="Clear all">Delete</button>
              </div>
            </div>

            <div className={styles.outputSection}>
              <h2 className={styles.outputSectionTitle}>Your content</h2>
              <p className={styles.outputSectionTitleAr}>المحتوى</p>
              {!hasContent ? (
                <p className={styles.outputEmpty}>Generate above to see your Financial Projections. Fill in your Financial Projections. Result will auto-save.</p>
              ) : (
                <section className={`${styles.contentCard} ${cardRevealed ? styles.contentCardRevealed : ''}`}>
                  <div className={styles.contentCardHeader}>
                    <span className={styles.contentLabel}>Fill in your Financial Projections</span>
                    <button type="button" className={styles.copyBtn} onClick={copyToClipboard} title="Copy">Copy</button>
                  </div>
                  <div className={styles.contentBody}>{content}</div>
                  <div className={styles.charCount}>{content.length}/{CONTENT_LIMIT}</div>
                </section>
              )}
            </div>
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Use this tool to build out your Financial Projections in the plan section. One simple input lets AI generate a clear narrative on revenue, costs, growth, and key targets.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Fill in the fields — describe your startup and any numbers you know</li>
                <li>Save your progress — content auto-saves as you generate or edit</li>
                <li>Mark as done when complete — use the dashboard to track completion</li>
              </ol>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Done is better than perfect — fill in what you know today. You can refine numbers later in the Financials section (Runway, Budget, Financial Model).</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
