import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import layoutStyles from './CommandCenter.module.css'
import styles from './SalesStrategy.module.css'

const STORAGE_KEY = 'aurora-tool-data-sales-strategy'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const FIELDS: { id: string; labelEn: string; labelAr: string; descEn: string; limit: number; icon: string }[] = [
  { id: 'salesModel', labelEn: 'Sales Model', labelAr: 'نموذج المبيعات', descEn: "What's your primary sales model? Self-serve, PLG, inside sales, field sales, or hybrid? Why?", limit: 400, icon: '🛒' },
  { id: 'idealCustomer', labelEn: 'Ideal Customer Profile (ICP)', labelAr: 'ملف العميل المثالي', descEn: 'Describe your ideal paying customer. Demographics, behavior, triggers, budget.', limit: 400, icon: '👤' },
  { id: 'salesCycle', labelEn: 'Sales Cycle & Stages', labelAr: 'دورة البيع والمراحل', descEn: 'Map your sales cycle from first touch to closed deal. Include timeline for each stage.', limit: 500, icon: '🔄' },
  { id: 'objections', labelEn: 'Top 5 Objections + Responses', labelAr: 'أهم 5 اعتراضات + الردود', descEn: "What are the top 5 objections you'll hear? Write the response for each.", limit: 600, icon: '💬' },
  { id: 'pricingNegotiation', labelEn: 'Pricing & Negotiation', labelAr: 'التسعير والتفاوض', descEn: 'How do you handle pricing discussions? Discounts, enterprise pricing, negotiation rules.', limit: 400, icon: '💰' },
  { id: 'salesTargets', labelEn: 'Quarterly Sales Targets', labelAr: 'الأهداف الفصلية للمبيعات', descEn: 'What are your sales targets for each quarter of Year 1?', limit: 400, icon: '🎯' },
]

type FormState = Record<string, string>

function loadStored(): Partial<FormState> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

export function SalesStrategy() {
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
      const sections = await generateFoundationTool('sales-strategy', startup.toPayload(), contextInput.trim() || undefined)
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
    if (!window.confirm('Clear all Sales Strategy content? This cannot be undone.')) return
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
            <span>Sales Strategy</span>
          </nav>
          <Link to="/demo/plan" className={styles.backLink} aria-label="Back to Plan">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📈</span>
            <div>
              <h1 className={styles.pageTitle}>Sales Strategy</h1>
              <p className={styles.pageTitleAr}>خطة المبيعات</p>
              <p className={styles.pageDesc}>One input below — AI builds Sales Model, ICP, Sales Cycle, Top 5 Objections + Responses, Pricing & Negotiation, Quarterly Targets. Auto-saved. Interactive cards with smooth reveal.</p>
            </div>
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.oneInputSection}>
              <label className={styles.oneInputLabel}>Describe your product and sales context</label>
              <p className={styles.oneInputHint}>المنتج، نموذج البيع (PLG / inside sales)، الجمهور المثالي، الاعتراضات المتوقعة، التسعير — اكتب بأي تفاصيل، الـ AI يبني خطة مبيعات كاملة ويحفظ تلقائياً.</p>
              <textarea className={styles.oneInputTextarea} value={contextInput} onChange={(e) => setContextInput(e.target.value)} placeholder="e.g. PLG for $49/yr individual plans; inside sales for accelerator/enterprise $5K+. ICP: first-time Saudi founder, 28-35, pre-pitch. Objections: 'Too expensive', 'I use Notion', 'I'll do it later'. No discount on individual; volume pricing for enterprise." rows={5} />
              <div className={styles.oneInputActions}>
                <button type="button" className={styles.generateAllBtn} onClick={handleGenerateAI} disabled={aiLoading}>
                  {aiLoading ? 'Generating…' : 'Generate full sales strategy with AI ✦'}
                </button>
                {hasContent && <span className={styles.savedBadge}>Saved</span>}
                <button type="button" className={styles.deleteBtn} onClick={handleDelete} title="Clear all">Delete</button>
              </div>
            </div>

            <div className={styles.outputSection}>
              <h2 className={styles.outputSectionTitle}>AI-generated Sales Strategy</h2>
              <p className={styles.outputSectionTitleAr}>خطة المبيعات (معتمدة على الذكاء الاصطناعي)</p>
              {!hasContent ? (
                <p className={styles.outputEmpty}>Generate above to see Sales Model, ICP, Cycle, Objections, Pricing, and Targets here. Result will auto-save and cards will animate in.</p>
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
              <p className={styles.guideText}>Your Sales Strategy defines how money actually enters your bank account. It covers the model (how customers buy), the cycle (how long it takes), objection handling (what blocks the sale), and targets (how much you expect). Even PLG companies need a sales strategy — the product IS the salesperson.</p>
              <p className={styles.guideTextAr}>استراتيجية المبيعات تحدد كيف تدخل الأموال فعلياً إلى حسابك. تغطي النموذج ودورة البيع والتعامل مع الاعتراضات والأهداف.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Choose your sales model based on price point — under $100/yr = self-serve/PLG, over $5K = inside sales</li>
                <li>Define your ICP with painful specificity — &apos;founders&apos; is too broad, &apos;Saudi first-time founders about to pitch&apos; is perfect</li>
                <li>Map every stage of your sales cycle with expected timeline</li>
                <li>Write out your top 5 objections and rehearse responses until they&apos;re automatic</li>
                <li>Set pricing rules BEFORE you negotiate — emotional discounting kills margins</li>
                <li>Set quarterly targets that ramp realistically — hockey stick projections are fantasy</li>
              </ol>
            </div>
            <div className={styles.exampleBlock}>
              <h4 className={styles.exampleTitle}>EXAMPLE (Sales Model)</h4>
              <p>PLG for individual plans ($49/yr). Users sign up free, complete 3+ tools, hit paywall, upgrade. Inside sales for accelerator/enterprise ($5K+). Outbound via partnerships + warm intros only.</p>
              <h4 className={styles.exampleTitle}>EXAMPLE (Objections)</h4>
              <p>&quot;We use spreadsheets&quot; → Show time/cost calculator. &quot;Too expensive&quot; → Compare to HR hire ($2K/mo). &quot;Security concerns&quot; → SOC 2, AWS Middle East.</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>The most underrated sales technique for SaaS: the &apos;aha moment&apos; audit. Find the exact action where free users say &quot;wow, this is worth paying for.&quot; For Slack it was 2,000 messages. For Dropbox it was sharing a file. Figure out what that action is for you (e.g. completing 3 tools? seeing an auto-generated pitch deck?) and engineer your free experience to get users there as fast as possible.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
