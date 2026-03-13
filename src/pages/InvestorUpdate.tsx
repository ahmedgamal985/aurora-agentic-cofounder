import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import layoutStyles from './CommandCenter.module.css'
import styles from './InvestorUpdate.module.css'

const STORAGE_KEY = 'aurora-investor-update'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const FIELDS: { id: string; labelEn: string; labelAr: string; descEn: string; descAr: string; limit: number; icon: string; variant?: 'green' | 'red' }[] = [
  { id: 'updateMonth', labelEn: 'Month & Year', labelAr: 'الشهر والسنة', descEn: 'Which month is this update for?', descAr: 'لأي شهر هذا التحديث؟', limit: 50, icon: '📅' },
  { id: 'highlights', labelEn: 'Highlights (Wins)', labelAr: 'الإنجازات', descEn: 'Top 3-5 wins this month. Lead with the best.', descAr: 'أفضل 3-5 إنجازات هذا الشهر.', limit: 500, icon: '🟢', variant: 'green' },
  { id: 'lowlights', labelEn: 'Lowlights (Challenges)', labelAr: 'التحديات', descEn: 'Top 2-3 challenges. Be honest — investors respect transparency.', descAr: 'أبرز 2-3 تحديات. كن صريحاً.', limit: 400, icon: '🔴', variant: 'red' },
  { id: 'keyMetrics', labelEn: 'Key Metrics', labelAr: 'المقاييس الرئيسية', descEn: '5-8 key metrics with month-over-month comparison.', descAr: '5-8 مقاييس رئيسية مع مقارنة شهرية.', limit: 500, icon: '📊' },
  { id: 'priorities', labelEn: 'Next Month Priorities', labelAr: 'أولويات الشهر القادم', descEn: 'Top 3 priorities for next month.', descAr: 'أهم 3 أولويات للشهر القادم.', limit: 400, icon: '🎯' },
  { id: 'askForHelp', labelEn: 'Asks (How Investors Can Help)', labelAr: 'طلبات المساعدة', descEn: 'What do you need from investors? Intros, advice, resources?', descAr: 'ماذا تحتاج من المستثمرين؟ تقديمات، نصائح، موارد؟', limit: 400, icon: '🙏' },
  { id: 'cashPosition', labelEn: 'Cash Position', labelAr: 'الوضع المالي', descEn: 'Current cash, burn, and runway.', descAr: 'النقد الحالي، الحرق، والعمر.', limit: 300, icon: '💰' },
]

type FormState = Record<string, string>

function loadStored(): Partial<FormState> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

export function InvestorUpdate() {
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
    const input = contextInput.trim()
    if (!input) return
    setAiError(null)
    setAiLoading(true)
    try {
      const sections = await generateFoundationTool('investor-update', startup.toPayload(), input)
      const next: FormState = { ...form }
      sections.forEach((s) => {
        if (s.id && next.hasOwnProperty(s.id)) {
          const f = FIELDS.find((x) => x.id === s.id)
          next[s.id] = (s.content || '').slice(0, f?.limit ?? 500)
        }
      })
      setForm(next)
      /* saved automatically via useEffect(save) when form updates */
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'AI generation failed')
    } finally {
      setAiLoading(false)
    }
  }, [contextInput, form, startup])

  const handleDelete = useCallback(() => {
    if (!window.confirm('Clear all investor update content? This cannot be undone.')) return
    const empty: FormState = {}
    FIELDS.forEach((f) => { empty[f.id] = '' })
    setForm(empty)
    setContextInput('')
    try { localStorage.removeItem(STORAGE_KEY) } catch (_) {}
  }, [])

  const copyToClipboard = useCallback((text: string) => {
    if (!text) return
    navigator.clipboard.writeText(text).catch(() => {})
  }, [])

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
              <Link key={s.id} to={s.id === '01' ? '/demo/foundation' : s.id === '02' ? '/demo/plan' : s.id === '03' ? '/demo/launch' : '/demo/grow'} className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
                <span className={layoutStyles.navItemNum}>{s.id}</span>
                <span>{s.title}</span>
                <span className={layoutStyles.navItemAr}>{s.titleAr}</span>
              </Link>
            ))}
          </div>
          <div className={layoutStyles.navGroup}>
            <div className={layoutStyles.navGroupTitle}>MANAGE</div>
            <div className={layoutStyles.navGroupTitleAr}>الإدارة</div>
            <Link to="/demo/financials" className={layoutStyles.navItemActive} onClick={() => setSidebarOpen(false)}>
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
            <Link to="/demo/financials" className={styles.breadcrumbLink}>Financials</Link>
            <span className={styles.breadcrumbSep}>/</span>
            <span>Investor Update</span>
          </nav>
          <Link to="/demo/financials" className={styles.backLink} aria-label="Back to Financials">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📮</span>
            <div>
              <h1 className={styles.pageTitle}>Investor Update</h1>
              <p className={styles.pageTitleAr}>تقرير المستثمرين</p>
              <p className={styles.pageDesc}>One input below — AI generates the full update (highlights, lowlights, metrics, priorities, asks, cash). Auto-saved.</p>
            </div>
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.oneInputSection}>
              <label className={styles.oneInputLabel}>Describe your month</label>
              <p className={styles.oneInputHint}>الشهر، الإنجازات، التحديات، الأرقام، أولويات الشهر القادم، ماذا تحتاج من المستثمرين — اكتب بأي ترتيب، الـ AI يرتبها ويخرج التقرير كامل.</p>
              <textarea className={styles.oneInputTextarea} value={contextInput} onChange={(e) => setContextInput(e.target.value)} placeholder="e.g. February 2026. MRR 45K SAR, 3 new customers, Nüwa 2.0 done. Challenges: retention low. Next: activation 50%, 2 partnerships. Need intros to Oasis500." rows={5} />
              <div className={styles.oneInputActions}>
                <button type="button" className={styles.generateAllBtn} onClick={handleGenerateAI} disabled={aiLoading || !contextInput.trim()}>
                  {aiLoading ? 'Generating…' : 'Generate full update with AI ✦'}
                </button>
                {Object.values(form).some((v) => (v ?? '').length > 0) && (
                  <span className={styles.savedBadge}>Saved</span>
                )}
                <button type="button" className={styles.deleteBtn} onClick={handleDelete} title="Clear all">Delete</button>
              </div>
            </div>

            <div className={styles.outputSection}>
              <h2 className={styles.outputSectionTitle}>AI-generated update</h2>
              <p className={styles.outputSectionTitleAr}>تقرير المستثمرين (معتمد على الذكاء الاصطناعي)</p>
              {!Object.values(form).some((v) => (v ?? '').length > 0) ? (
                <p className={styles.outputEmpty}>Generate an update above to see the full report here. It will auto-save.</p>
              ) : (
                FIELDS.map((f) => (
                  <section key={f.id} className={styles.fieldCard} data-variant={f.variant}>
                    <div className={styles.fieldCardHeader}>
                      <h3 className={styles.fieldTitle}><span className={styles.fieldIcon}>{f.icon}</span> {f.labelEn}</h3>
                      <button type="button" className={styles.copyBtn} onClick={() => copyToClipboard(form[f.id] ?? '')} title="Copy">Copy</button>
                    </div>
                    <p className={styles.fieldTitleAr}>{f.labelAr}</p>
                    <div className={styles.fieldContent}>{form[f.id] || '—'}</div>
                    <div className={styles.charCount}>{(form[f.id] ?? '').length}/{f.limit}</div>
                  </section>
                ))
              )}
            </div>
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Monthly investor updates build trust and keep your investors engaged. The best updates are honest, data-driven, and always include a clear ask. Send even when things aren&apos;t going well — especially then.</p>
              <p className={styles.guideTextAr}>التقارير الشهرية تبني الثقة وتبقي المستثمرين مشاركين.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO USE</h4>
              <ol className={styles.guideList}>
                <li>Write your month in one box (wins, challenges, numbers, asks — any order)</li>
                <li>Click &quot;Generate full update with AI&quot;</li>
                <li>AI fills all sections; result is saved automatically</li>
              </ol>
            </div>
            <div className={styles.exampleBlock}>
              <h4 className={styles.exampleTitle}>EXAMPLE</h4>
              <p><strong>Month:</strong> &quot;February 2026&quot;</p>
              <p><strong>Highlights:</strong> &quot;1. $2.3K MRR (+18% MoM) 2. 10 new Grow tools (47 total) 3. MILE Institute partnership signed 4. NPS 40→45 5. 200 new organic signups&quot;</p>
              <p><strong>Lowlights:</strong> &quot;1. D30 retention 8% (target: 15%) 2. Single channel risk (Twitter) 3. Onboarding too complex (60% drop)&quot;</p>
              <p><strong>Cash:</strong> &quot;Cash: $47.1K | Burn: $2.9K | Revenue: $2.35K | Net burn: $550 | Runway: 85 months&quot;</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Warren Buffett&apos;s rule applies: deliver bad news fast and good news slow. Your investors will respect honesty 100x more than spin. The founders who hide problems are the ones who lose trust permanently.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
