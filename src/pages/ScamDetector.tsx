import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import layoutStyles from './CommandCenter.module.css'
import styles from './ScamDetector.module.css'

const STORAGE_KEY = 'aurora-tool-data-scam-detector'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const FIELDS: { id: string; labelEn: string; labelAr: string; descEn: string; icon: string }[] = [
  { id: 'verdict', labelEn: 'Verdict', labelAr: 'النتيجة', descEn: 'Risk level: High / Medium / Low / Likely legitimate.', icon: '⚖️' },
  { id: 'scamType', labelEn: 'Scam type', labelAr: 'نوع الاحتيال', descEn: 'e.g. Phishing, fake investment, impersonation.', icon: '🏷️' },
  { id: 'redFlags', labelEn: 'Red flags', labelAr: 'علامات التحذير', descEn: 'Specific red flags in this message or offer.', icon: '🚩' },
  { id: 'recommendation', labelEn: 'Recommendation', labelAr: 'التوصية', descEn: 'What you should do next.', icon: '✅' },
]

type FormState = Record<string, string>

function loadStored(): Partial<FormState> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

export function ScamDetector() {
  const startup = useStartupContext()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [messageInput, setMessageInput] = useState('')
  const [form, setForm] = useState<FormState>(() => {
    const stored = loadStored()
    const out: FormState = {}
    FIELDS.forEach((f) => { const v = stored[f.id]; out[f.id] = typeof v === 'string' ? v : '' })
    return out
  })
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)
  const [cardsRevealed, setCardsRevealed] = useState(false)

  useEffect(() => {
    const stored = loadStored()
    FIELDS.forEach((f) => {
      const v = stored[f.id]; if (v != null && typeof v === 'string') setForm((prev) => ({ ...prev, [f.id]: v }))
    })
  }, [])

  const save = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form))
    } catch (_) {}
  }, [form])

  useEffect(() => { save() }, [save])

  const handleAnalyze = useCallback(async () => {
    setAiError(null)
    setAiLoading(true)
    setCardsRevealed(false)
    try {
      const sections = await generateFoundationTool('scam-detector', startup.toPayload(), messageInput.trim() || undefined)
      const next: FormState = { ...form }
      sections.forEach((s) => {
        if (s.id && next.hasOwnProperty(s.id)) next[s.id] = (s.content || '').trim()
      })
      setForm(next)
      requestAnimationFrame(() => setCardsRevealed(true))
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'Analysis failed')
    } finally {
      setAiLoading(false)
    }
  }, [messageInput, form, startup])

  useEffect(() => {
    if (Object.values(form).some((v) => (v ?? '').length > 0) && !cardsRevealed && !aiLoading) {
      setCardsRevealed(true)
    }
  }, [form, cardsRevealed, aiLoading])

  const handleDelete = useCallback(() => {
    if (!window.confirm('Clear all Scam Detector results? This cannot be undone.')) return
    const empty: FormState = {}
    FIELDS.forEach((f) => { empty[f.id] = '' })
    setForm(empty)
    setMessageInput('')
    setCardsRevealed(false)
    try { localStorage.removeItem(STORAGE_KEY) } catch (_) {}
  }, [])

  const copyToClipboard = useCallback((text: string) => {
    if (!text) return
    navigator.clipboard.writeText(text).catch(() => {})
  }, [])

  const hasContent = Object.values(form).some((v) => (v ?? '').length > 0)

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
            <span>Scam Detector</span>
          </nav>
          <Link to="/demo/plan" className={styles.backLink} aria-label="Back to Plan">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>🛡️</span>
            <div>
              <h1 className={styles.pageTitle}>Scam Detector</h1>
              <p className={styles.pageTitleAr}>كاشف الاحتيال</p>
              <p className={styles.pageDesc}>Paste a message, email, or investment offer — AI detects fraudulent messages, fake investment offers, and phishing. Result auto-saved.</p>
            </div>
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.oneInputSection}>
              <label className={styles.oneInputLabel}>Paste message, email, or offer to check</label>
              <p className={styles.oneInputHint}>الصق الرسالة أو الإيميل أو عرض الاستثمار — الـ AI يحدد إن كان احتيالاً أو عرضاً مزيفاً أو تصيداً ويُظهر النتيجة والتوصية.</p>
              <textarea className={styles.oneInputTextarea} value={messageInput} onChange={(e) => setMessageInput(e.target.value)} placeholder="Paste the full text of the message, email, or investment offer you want to check..." rows={6} />
              <div className={styles.oneInputActions}>
                <button type="button" className={styles.generateAllBtn} onClick={handleAnalyze} disabled={aiLoading}>
                  {aiLoading ? 'Analyzing…' : 'Analyze with AI ✦'}
                </button>
                {hasContent && <span className={styles.savedBadge}>Saved</span>}
                <button type="button" className={styles.deleteBtn} onClick={handleDelete} title="Clear all">Delete</button>
              </div>
            </div>

            <div className={styles.outputSection}>
              <h2 className={styles.outputSectionTitle}>AI analysis</h2>
              <p className={styles.outputSectionTitleAr}>تحليل الذكاء الاصطناعي</p>
              {!hasContent ? (
                <p className={styles.outputEmpty}>Paste a message, email, or investment offer above and click Analyze. The AI will tell you if it looks like a scam and what to do.</p>
              ) : (
                <div className={styles.cardsStack}>
                  {FIELDS.map((f, i) => (
                    <section
                      key={f.id}
                      className={`${styles.fieldCard} ${cardsRevealed ? styles.fieldCardRevealed : ''}`}
                      style={{ animationDelay: cardsRevealed ? `${i * 80}ms` : undefined }}
                    >
                      <div className={styles.fieldCardHeader}>
                        <h3 className={styles.fieldTitle}><span className={styles.fieldIcon}>{f.icon}</span> {f.labelEn}</h3>
                        <button type="button" className={styles.copyBtn} onClick={() => copyToClipboard(form[f.id] ?? '')} title="Copy">Copy</button>
                      </div>
                      <p className={styles.fieldTitleAr}>{f.labelAr}</p>
                      <p className={styles.fieldDesc}>{f.descEn}</p>
                      <div className={styles.fieldContent}>{form[f.id] || '—'}</div>
                    </section>
                  ))}
                </div>
              )}
            </div>
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT DOES THIS DETECT?</h4>
              <p className={styles.guideText}>Scam Detector helps you spot: fraudulent messages, fake investment offers, phishing emails, and other common scams. Paste the full text and get a verdict, red flags, and what to do next.</p>
              <p className={styles.guideTextAr}>يكشف الرسائل الاحتيالية وعروض الاستثمار المزيفة وإيميلات النصب.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO USE</h4>
              <ol className={styles.guideList}>
                <li>Copy the full message, email, or investment offer.</li>
                <li>Paste it in the box above and click Analyze.</li>
                <li>Read the verdict, scam type, red flags, and recommendation.</li>
                <li>Do not reply or click links if the verdict is High risk.</li>
              </ol>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>If the AI says &quot;High risk&quot;, do not send money or personal data. Verify any offer through official channels (website, phone number from a trusted source). When in doubt, don’t.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
