import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import layoutStyles from './CommandCenter.module.css'
import styles from './FraudSafetyReadiness.module.css'

const STORAGE_KEY = 'aurora-tool-data-fraud-safety-readiness'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const FIELDS: { id: string; labelEn: string; labelAr: string; descEn: string; limit: number; icon: string }[] = [
  { id: 'commonFraudScenarios', labelEn: 'Common Fraud & Abuse Scenarios', labelAr: 'سيناريوهات الاحتيال والإساءة', descEn: 'Possible fraud/abuse scenarios that could affect your app (fake accounts, chargebacks, bots, etc.).', limit: 500, icon: '🛡️' },
  { id: 'paymentFraud', labelEn: 'Payment & Financial Fraud', labelAr: 'احتيال الدفع والمالية', descEn: 'Payment fraud risks and mitigations (3DS, velocity checks, refund abuse).', limit: 450, icon: '💳' },
  { id: 'accountAbuse', labelEn: 'Account Abuse & Takeover', labelAr: 'إساءة الحسابات والاستيلاء', descEn: 'Account takeover, fake signups, bot abuse — how to detect and prevent.', limit: 450, icon: '👤' },
  { id: 'dataProtection', labelEn: 'Data & Privacy Safety', labelAr: 'سلامة البيانات والخصوصية', descEn: 'Data leaks, scraping, PII handling — what to implement before launch.', limit: 450, icon: '🔒' },
  { id: 'mitigationChecklist', labelEn: 'Mitigation Checklist', labelAr: 'قائمة إغلاق الثغرات', descEn: 'Concrete actions to close gaps (verification, rate limits, fraud rules, logging).', limit: 550, icon: '✅' },
  { id: 'launchReadiness', labelEn: 'Safety Launch Checklist', labelAr: 'جاهزية الأمان للإطلاق', descEn: 'What must be in place before going live (auth, moderation, support, legal).', limit: 400, icon: '🚀' },
]

type FormState = Record<string, string>

function loadStored(): Partial<FormState> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

export function FraudSafetyReadiness() {
  const startup = useStartupContext()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [contextInput, setContextInput] = useState('')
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

  const handleGenerateAI = useCallback(async () => {
    setAiError(null)
    setAiLoading(true)
    setCardsRevealed(false)
    try {
      const sections = await generateFoundationTool('fraud-safety-readiness', startup.toPayload(), contextInput.trim() || undefined)
      const next: FormState = { ...form }
      sections.forEach((s) => {
        if (s.id && next.hasOwnProperty(s.id)) {
          const f = FIELDS.find((x) => x.id === s.id)
          next[s.id] = (s.content || '').slice(0, f?.limit ?? 550)
        }
      })
      setForm(next)
      requestAnimationFrame(() => setCardsRevealed(true))
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'AI generation failed')
    } finally {
      setAiLoading(false)
    }
  }, [contextInput, form, startup])

  useEffect(() => {
    if (Object.values(form).some((v) => (v ?? '').length > 0) && !cardsRevealed && !aiLoading) {
      setCardsRevealed(true)
    }
  }, [form, cardsRevealed, aiLoading])

  const handleDelete = useCallback(() => {
    if (!window.confirm('Clear all Fraud & Safety Readiness content? This cannot be undone.')) return
    const empty: FormState = {}
    FIELDS.forEach((f) => { empty[f.id] = '' })
    setForm(empty)
    setContextInput('')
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
            <span>Fraud & Safety Readiness</span>
          </nav>
          <Link to="/demo/plan" className={styles.backLink} aria-label="Back to Plan">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>🛡️</span>
            <div>
              <h1 className={styles.pageTitle}>Fraud & Safety Readiness</h1>
              <p className={styles.pageTitleAr}>جاهزية الاحتيال والأمان</p>
              <p className={styles.pageDesc}>AI Agent for user safety: possible fraud and abuse scenarios for your app, with concrete mitigations. Helps women founders and all founders launch safer. One input → full report. Auto-saved.</p>
            </div>
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.oneInputSection}>
              <label className={styles.oneInputLabel}>Describe your app or product</label>
              <p className={styles.oneInputHint}>نوع التطبيق، الدفع، المستخدمين، البيانات — الـ AI يبني تقرير احتيال وأمان (سيناريوهات + دفعات + حسابات + بيانات + قائمة إغلاق ثغرات + جاهزية إطلاق) ويحفظ تلقائياً.</p>
              <textarea className={styles.oneInputTextarea} value={contextInput} onChange={(e) => setContextInput(e.target.value)} placeholder="e.g. B2C mobile app with in-app purchases and user-generated content. Users sign up with email; we store profile and payment data. Launching in 3 months." rows={5} />
              <div className={styles.oneInputActions}>
                <button type="button" className={styles.generateAllBtn} onClick={handleGenerateAI} disabled={aiLoading}>
                  {aiLoading ? 'Generating…' : 'Generate Fraud & Safety report with AI ✦'}
                </button>
                {hasContent && <span className={styles.savedBadge}>Saved</span>}
                <button type="button" className={styles.deleteBtn} onClick={handleDelete} title="Clear all">Delete</button>
              </div>
            </div>

            <div className={styles.outputSection}>
              <h2 className={styles.outputSectionTitle}>AI-generated Fraud & Safety Readiness</h2>
              <p className={styles.outputSectionTitleAr}>جاهزية الاحتيال والأمان (معتمد على الذكاء الاصطناعي)</p>
              {!hasContent ? (
                <p className={styles.outputEmpty}>Generate above to see fraud scenarios, payment/account/data safety, mitigation checklist, and launch readiness. Result will auto-save and cards will animate in.</p>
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
                      <div className={styles.charCount}>{(form[f.id] ?? '').length}/{f.limit}</div>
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
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>User safety and fraud readiness help you close gaps before launch. Aurora supports women founders and all founders with an AI agent that lists possible fraud and abuse scenarios (fake signups, payment fraud, account takeover, data abuse) and gives concrete mitigations. Fewer surprises after launch.</p>
              <p className={styles.guideTextAr}>سلامة المستخدم وجاهزية الاحتيال تساعدك على إغلاق الثغرات قبل الإطلاق. Aurora يدعم المؤسسات وجميع المؤسسين.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO USE</h4>
              <ol className={styles.guideList}>
                <li>Describe your app: type (SaaS, marketplace, mobile), payments, user data, content.</li>
                <li>Generate the report — AI will list scenarios and mitigations.</li>
                <li>Implement the mitigation checklist before or at launch.</li>
                <li>Review after launch; update as you add features or see new risks.</li>
              </ol>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Fraud and abuse often spike after launch when bad actors discover your product. Closing the main gaps (email verification, rate limits, payment checks, logging) before launch reduces risk and builds trust with users and investors.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
