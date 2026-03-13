import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import layoutStyles from './CommandCenter.module.css'
import styles from './AssumptionsTracker.module.css'

const STORAGE_KEY = 'aurora-tool-data-assumptions-tracker'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const FIELDS: { id: string; labelEn: string; labelAr: string; descEn: string; limit: number; icon: string }[] = [
  { id: 'customerAssumptions', labelEn: 'Customer Assumptions', labelAr: 'افتراضات العملاء', descEn: 'What are you assuming about your customers? Who they are, how they behave, willingness to pay.', limit: 500, icon: '👥' },
  { id: 'productAssumptions', labelEn: 'Product Assumptions', labelAr: 'افتراضات المنتج', descEn: 'What are you assuming about your product? Features, usability, technical feasibility.', limit: 500, icon: '📦' },
  { id: 'marketAssumptions', labelEn: 'Market Assumptions', labelAr: 'افتراضات السوق', descEn: 'What are you assuming about the market? Size, growth, timing, competition.', limit: 500, icon: '📊' },
  { id: 'financialAssumptions', labelEn: 'Financial Assumptions', labelAr: 'افتراضات مالية', descEn: 'What are you assuming about finances? Pricing, costs, margins, growth rates.', limit: 500, icon: '💰' },
  { id: 'validationStatus', labelEn: 'Validation Status Overview', labelAr: 'نظرة عامة على حالة التحقق', descEn: 'Categorize all assumptions: Validated, Testing, Assumed (untested), or Invalidated.', limit: 500, icon: '✓' },
  { id: 'nextExperiments', labelEn: 'Next 3 Experiments', labelAr: 'التجارب الثلاث القادمة', descEn: 'What 3 experiments will you run next to validate your riskiest assumptions?', limit: 600, icon: '🧪' },
]

type FormState = Record<string, string>

function loadStored(): Partial<FormState> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

export function AssumptionsTracker() {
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
      const sections = await generateFoundationTool('assumptions-tracker', startup.toPayload(), contextInput.trim() || undefined)
      const next: FormState = { ...form }
      sections.forEach((s) => {
        if (s.id && next.hasOwnProperty(s.id)) {
          const f = FIELDS.find((x) => x.id === s.id)
          next[s.id] = (s.content || '').slice(0, f?.limit ?? 600)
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
    if (!window.confirm('Clear all Assumptions Tracker content? This cannot be undone.')) return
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
            <span>Assumptions Tracker</span>
          </nav>
          <Link to="/demo/plan" className={styles.backLink} aria-label="Back to Plan">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📋</span>
            <div>
              <h1 className={styles.pageTitle}>Assumptions Tracker</h1>
              <p className={styles.pageTitleAr}>تتبع الافتراضات</p>
              <p className={styles.pageDesc}>One input below — AI builds Customer, Product, Market, Financial assumptions + Validation Status + Next 3 Experiments. Auto-saved. Interactive cards.</p>
            </div>
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.oneInputSection}>
              <label className={styles.oneInputLabel}>Describe your startup and key assumptions</label>
              <p className={styles.oneInputHint}>المنتج، العملاء، السوق، المالية، ما تم التحقق منه وما لا — اكتب بأي تفاصيل، الـ AI يبني متتبع افتراضات كامل (4 فئات + حالة التحقق + التجارب الثلاث القادمة) ويحفظ تلقائياً.</p>
              <textarea className={styles.oneInputTextarea} value={contextInput} onChange={(e) => setContextInput(e.target.value)} placeholder="e.g. B2B SaaS for MENA founders. Assumed: they pay $49/yr, need bilingual tools, churn <5%. Validated: 50 interviews, NPS 62. Testing: pricing conversion. Need to test: scalability at 10K users." rows={5} />
              <div className={styles.oneInputActions}>
                <button type="button" className={styles.generateAllBtn} onClick={handleGenerateAI} disabled={aiLoading}>
                  {aiLoading ? 'Generating…' : 'Generate full assumptions tracker with AI ✦'}
                </button>
                {hasContent && <span className={styles.savedBadge}>Saved</span>}
                <button type="button" className={styles.deleteBtn} onClick={handleDelete} title="Clear all">Delete</button>
              </div>
            </div>

            <div className={styles.outputSection}>
              <h2 className={styles.outputSectionTitle}>AI-generated Assumptions Tracker</h2>
              <p className={styles.outputSectionTitleAr}>تتبع الافتراضات (معتمد على الذكاء الاصطناعي)</p>
              {!hasContent ? (
                <p className={styles.outputEmpty}>Generate above to see Customer, Product, Market, Financial assumptions, Validation Status, and Next 3 Experiments. Result will auto-save and cards will animate in.</p>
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
              <p className={styles.guideText}>Every startup is built on assumptions — about customers, product, market, and finances. The Assumptions Tracker forces you to NAME every assumption, categorize its validation status, and plan experiments to test the riskiest ones. The most dangerous assumptions are the ones you forget to list.</p>
              <p className={styles.guideTextAr}>كل شركة ناشئة مبنية على افتراضات. متتبع الافتراضات يجبرك على تسمية كل افتراض وتصنيف حالته وتخطيط تجارب لاختبار الأخطر.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>List EVERY assumption across 4 categories: customer, product, market, financial</li>
                <li>Tag each: ✅ Validated, 🧪 Testing, ⬜ Assumed, ❌ Invalidated</li>
                <li>Rank by risk: which assumption, if wrong, kills your business?</li>
                <li>Design cheap, fast experiments to test your top 3 riskiest assumptions</li>
                <li>Set clear success criteria BEFORE running each experiment</li>
                <li>Review weekly — assumptions change as you learn</li>
              </ol>
            </div>
            <div className={styles.exampleBlock}>
              <h4 className={styles.exampleTitle}>EXAMPLE (Customer)</h4>
              <p>MENA founders need structured planning — ✅ VALIDATED (50 interviews). Will pay $49/yr — 🧪 TESTING. Non-technical 25–40 primary — ⬜ ASSUMED.</p>
              <h4 className={styles.exampleTitle}>EXAMPLE (Next 3 Experiments)</h4>
              <p>1. A/B test $39 vs $49 vs $59 — success: $49 within 20% of $39 conversion. 2. Survey: &quot;Would you sign up if English-only?&quot; — success: &gt;40% say No. 3. Load test 5K users — success: &lt;2s load.</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>The most dangerous assumptions are the ones you forget to list — they&apos;re so deeply embedded in your thinking that you treat them as facts. Try this: ask a friend who knows nothing about your industry to challenge every statement in your pitch deck. The statements they question that make you uncomfortable? Those are your hidden assumptions. Add them to the tracker immediately.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
