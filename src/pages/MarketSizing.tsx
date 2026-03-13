import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import layoutStyles from './CommandCenter.module.css'
import styles from './MarketSizing.module.css'

const STORAGE_KEY = 'aurora-tool-data-market-sizing'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const FIELDS: { id: string; labelEn: string; labelAr: string; descEn: string; limit: number; icon: string }[] = [
  { id: 'tamTopDown', labelEn: 'TAM — Top-Down', labelAr: 'السوق الكلي — من أعلى لأسفل', descEn: 'What is the total addressable market using industry reports and research? Include your source.', limit: 400, icon: '📊' },
  { id: 'tamBottomUp', labelEn: 'TAM — Bottom-Up Validation', labelAr: 'السوق الكلي — التحقق من أسفل لأعلى', descEn: 'Validate your TAM with bottom-up math: [# of potential customers] × [annual spend per customer].', limit: 400, icon: '🔢' },
  { id: 'samFilters', labelEn: 'SAM — Serviceable Market + Filters', labelAr: 'السوق القابل للخدمة + الفلاتر', descEn: 'What portion can you realistically serve? List each filter you apply to narrow from TAM.', limit: 500, icon: '🎯' },
  { id: 'somCalculation', labelEn: 'SOM — Bottom-Up Calculation', labelAr: 'السوق القابل للحصول عليه — الحساب', descEn: 'Calculate SOM bottom-up: [realistic users you can reach] × [conversion %] × [price]. Show your math.', limit: 500, icon: '📐' },
  { id: 'marketGrowth', labelEn: 'Market Growth Drivers', labelAr: 'محركات نمو السوق', descEn: "What's the CAGR? What trends are driving growth? Why is NOW the right time?", limit: 500, icon: '📈' },
  { id: 'dataSources', labelEn: 'Data Sources & Methodology', labelAr: 'مصادر البيانات والمنهجية', descEn: 'List every source used. Include methodology notes and confidence level.', limit: 400, icon: '📚' },
]

type FormState = Record<string, string>

function loadStored(): Partial<FormState> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

export function MarketSizing() {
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
    setAiError(null)
    setAiLoading(true)
    try {
      const sections = await generateFoundationTool('market-sizing', startup.toPayload(), contextInput.trim() || undefined)
      const next: FormState = { ...form }
      sections.forEach((s) => {
        if (s.id && next.hasOwnProperty(s.id)) {
          const f = FIELDS.find((x) => x.id === s.id)
          next[s.id] = (s.content || '').slice(0, f?.limit ?? 500)
        }
      })
      setForm(next)
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'AI generation failed')
    } finally {
      setAiLoading(false)
    }
  }, [contextInput, form, startup])

  const handleDelete = useCallback(() => {
    if (!window.confirm('Clear all Market Sizing content? This cannot be undone.')) return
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
            <span>Market Sizing</span>
          </nav>
          <Link to="/demo/plan" className={styles.backLink} aria-label="Back to Plan">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📐</span>
            <div>
              <h1 className={styles.pageTitle}>Market Sizing</h1>
              <p className={styles.pageTitleAr}>حجم السوق (TAM / SAM / SOM)</p>
              <p className={styles.pageDesc}>One input below — AI builds TAM (top-down + bottom-up), SAM with filters, SOM calculation, growth drivers, and data sources. Auto-saved.</p>
            </div>
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.oneInputSection}>
              <label className={styles.oneInputLabel}>Describe your market and product</label>
              <p className={styles.oneInputHint}>المنتج، الجغرافيا، الشريحة المستهدفة، السعر، المصادر — اكتب بأي تفاصيل، الـ AI يبني TAM/SAM/SOM كاملة مع المصادر والحسابات ويحفظ تلقائياً.</p>
              <textarea className={styles.oneInputTextarea} value={contextInput} onChange={(e) => setContextInput(e.target.value)} placeholder="e.g. Bilingual startup OS for MENA founders. Target: Arabic-speaking, pre-seed to Series A. $49/yr. Sources: Statista, MAGNiTT, World Bank. MENA 500K new startups/year, 25% willing to pay for tools." rows={5} />
              <div className={styles.oneInputActions}>
                <button type="button" className={styles.generateAllBtn} onClick={handleGenerateAI} disabled={aiLoading}>
                  {aiLoading ? 'Generating…' : 'Generate full market sizing with AI ✦'}
                </button>
                {Object.values(form).some((v) => (v ?? '').length > 0) && (
                  <span className={styles.savedBadge}>Saved</span>
                )}
                <button type="button" className={styles.deleteBtn} onClick={handleDelete} title="Clear all">Delete</button>
              </div>
            </div>

            <div className={styles.outputSection}>
              <h2 className={styles.outputSectionTitle}>AI-generated Market Sizing</h2>
              <p className={styles.outputSectionTitleAr}>حجم السوق (معتمد على الذكاء الاصطناعي)</p>
              {!Object.values(form).some((v) => (v ?? '').length > 0) ? (
                <p className={styles.outputEmpty}>Generate above to see TAM, SAM, SOM, growth drivers, and data sources here. Result will auto-save.</p>
              ) : (
                FIELDS.map((f) => (
                  <section key={f.id} className={styles.fieldCard}>
                    <div className={styles.fieldCardHeader}>
                      <h3 className={styles.fieldTitle}><span className={styles.fieldIcon}>{f.icon}</span> {f.labelEn}</h3>
                      <button type="button" className={styles.copyBtn} onClick={() => copyToClipboard(form[f.id] ?? '')} title="Copy">Copy</button>
                    </div>
                    <p className={styles.fieldTitleAr}>{f.labelAr}</p>
                    <p className={styles.fieldDesc}>{f.descEn}</p>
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
              <p className={styles.guideText}>Market Sizing proves your opportunity is big enough to build a venture-scale business. Investors red-flag two things: absurdly large TAMs with no filtering, and bottom-up SOMs with no math. You need BOTH top-down (shows the big picture) and bottom-up (shows you can count). The two numbers should be in the same ballpark.</p>
              <p className={styles.guideTextAr}>تحديد حجم السوق يثبت أن فرصتك كبيرة بما يكفي. تحتاج كلا المنهجين: من أعلى لأسفل ومن أسفل لأعلى.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Start TAM top-down with industry reports (Statista, MAGNiTT, Gartner)</li>
                <li>Validate TAM bottom-up: total potential customers × annual spend</li>
                <li>Apply 3–5 filters to narrow TAM → SAM (geography, language, stage, willingness to pay)</li>
                <li>Calculate SOM bottom-up: realistic reach × conversion × price — show every step</li>
                <li>Find the CAGR and name 3+ growth drivers — growing markets forgive mistakes</li>
                <li>Cite every source — &quot;I think the market is big&quot; is an investor red flag</li>
              </ol>
            </div>
            <div className={styles.exampleBlock}>
              <h4 className={styles.exampleTitle}>EXAMPLE (TAM Top-Down)</h4>
              <p>&quot;$4.2B — global spend on startup planning and productivity tools (Statista 2024). Includes business plan software, startup OS, financial modeling, pitch deck builders.&quot;</p>
              <h4 className={styles.exampleTitle}>EXAMPLE (SOM)</h4>
              <p>&quot;Year 1: Reach 50K founders. 10% signup = 5,000 users. 10% free→paid = 500 paying. 500 × $49/yr = $24.5K ARR. Year 3: 5,000 paying × $49 = $245K ARR.&quot;</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>The investor sniff test: if your TAM top-down and TAM bottom-up are wildly different (more than 3× apart), something is wrong. Either your top-down includes irrelevant segments or your bottom-up is missing customer categories. When they converge, investors trust your numbers. When they diverge, they trust nothing.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
