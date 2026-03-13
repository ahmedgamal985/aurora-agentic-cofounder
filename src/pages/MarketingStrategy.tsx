import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import layoutStyles from './CommandCenter.module.css'
import styles from './MarketingStrategy.module.css'

const STORAGE_KEY = 'aurora-tool-data-marketing-strategy'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const FIELDS: { id: string; labelEn: string; labelAr: string; descEn: string; limit: number; icon: string }[] = [
  { id: 'positioning', labelEn: 'Positioning Statement', labelAr: 'بيان التموضع', descEn: "Complete: 'For [target], [product] is the [category] that [key benefit] unlike [alternatives].'", limit: 400, icon: '🎯' },
  { id: 'coreMessages', labelEn: '3 Core Messages', labelAr: '3 رسائل أساسية', descEn: 'What are the 3 key messages that drive your marketing? Each should speak to a different motivation.', limit: 500, icon: '💬' },
  { id: 'channels', labelEn: 'Top 3 Channels + Rationale', labelAr: 'أهم 3 قنوات + المبرر', descEn: 'What are your top 3 marketing channels? For each: why this channel, expected CAC, content type.', limit: 600, icon: '📡' },
  { id: 'contentStrategy', labelEn: 'Content Strategy', labelAr: 'استراتيجية المحتوى', descEn: 'What content will you create? Topics, formats, frequency, and distribution.', limit: 500, icon: '📝' },
  { id: 'budget', labelEn: 'Monthly Marketing Budget', labelAr: 'ميزانية التسويق الشهرية', descEn: 'How much will you spend on marketing monthly? Break down by channel.', limit: 400, icon: '💰' },
  { id: 'kpis', labelEn: 'Marketing KPIs', labelAr: 'مؤشرات الأداء التسويقية', descEn: 'What metrics will you track weekly to measure marketing success?', limit: 400, icon: '📊' },
]

type FormState = Record<string, string>

function loadStored(): Partial<FormState> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

export function MarketingStrategy() {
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
      const sections = await generateFoundationTool('marketing-strategy', startup.toPayload(), contextInput.trim() || undefined)
      const next: FormState = { ...form }
      sections.forEach((s) => {
        if (s.id && next.hasOwnProperty(s.id)) {
          const f = FIELDS.find((x) => x.id === s.id)
          next[s.id] = (s.content || '').slice(0, f?.limit ?? 600)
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
    if (!window.confirm('Clear all Marketing Strategy content? This cannot be undone.')) return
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
            <span>Marketing Strategy</span>
          </nav>
          <Link to="/demo/plan" className={styles.backLink} aria-label="Back to Plan">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📣</span>
            <div>
              <h1 className={styles.pageTitle}>Marketing Strategy</h1>
              <p className={styles.pageTitleAr}>خطة التسويق</p>
              <p className={styles.pageDesc}>One input below — AI builds Positioning, 3 Core Messages, Top 3 Channels, Content Strategy, Monthly Budget, and Marketing KPIs. Auto-saved.</p>
            </div>
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.oneInputSection}>
              <label className={styles.oneInputLabel}>Describe your product and marketing context</label>
              <p className={styles.oneInputHint}>المنتج، الجمهور، المنافسون، القنوات المفضلة، الميزانية — اكتب بأي تفاصيل، الـ AI يبني خطة تسويق كاملة ويحفظ تلقائياً.</p>
              <textarea className={styles.oneInputTextarea} value={contextInput} onChange={(e) => setContextInput(e.target.value)} placeholder="e.g. Bilingual startup OS for MENA founders. Target: first-time founders, pre-seed. Competitors: LivePlan (English), consultants. Prefer organic first: Twitter, YouTube, accelerator partnerships. $200/mo then scale." rows={5} />
              <div className={styles.oneInputActions}>
                <button type="button" className={styles.generateAllBtn} onClick={handleGenerateAI} disabled={aiLoading}>
                  {aiLoading ? 'Generating…' : 'Generate full strategy with AI ✦'}
                </button>
                {Object.values(form).some((v) => (v ?? '').length > 0) && (
                  <span className={styles.savedBadge}>Saved</span>
                )}
                <button type="button" className={styles.deleteBtn} onClick={handleDelete} title="Clear all">Delete</button>
              </div>
            </div>

            <div className={styles.outputSection}>
              <h2 className={styles.outputSectionTitle}>AI-generated Marketing Strategy</h2>
              <p className={styles.outputSectionTitleAr}>خطة التسويق (معتمدة على الذكاء الاصطناعي)</p>
              {!Object.values(form).some((v) => (v ?? '').length > 0) ? (
                <p className={styles.outputEmpty}>Generate above to see Positioning, Messages, Channels, Content, Budget, and KPIs here. Result will auto-save.</p>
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
              <p className={styles.guideText}>Your Marketing Strategy turns your product into a story people share. It covers positioning (how you&apos;re perceived), messaging (what you say), channels (where you say it), content (how you say it), budget (what you spend), and KPIs (how you measure). Without this, you&apos;re guessing.</p>
              <p className={styles.guideTextAr}>استراتيجية التسويق تحول منتجك إلى قصة يشاركها الناس. تغطي التموضع والرسائل والقنوات والمحتوى والميزانية والمؤشرات.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Nail positioning first — if you can&apos;t fill the positioning statement, you&apos;re not ready to market</li>
                <li>Craft 3 messages that speak to different buyer motivations (speed, cost, identity)</li>
                <li>Pick 3 channels max — going wide early means going shallow everywhere</li>
                <li>Plan content around SEO keywords your audience actually searches for</li>
                <li>Start with $0 budget (organic) — prove the channel works before spending</li>
                <li>Track KPIs weekly — if a channel doesn&apos;t show ROI in 30 days, kill it</li>
              </ol>
            </div>
            <div className={styles.exampleBlock}>
              <h4 className={styles.exampleTitle}>EXAMPLE (Positioning)</h4>
              <p>&quot;For first-time MENA founders who need to go from idea to investor-ready, StartupKit is the bilingual startup OS that provides 47 guided tools in Arabic and English at $49/yr, unlike LivePlan ($240/yr, English-only) and consultants ($5-10K).&quot;</p>
              <h4 className={styles.exampleTitle}>EXAMPLE (Channels)</h4>
              <p>&quot;1. Twitter/X — 50K+ MENA founders daily. $0 CAC. Daily threads. 2. YouTube — Arabic startup tutorials. $0 CAC. Weekly videos. 3. Accelerator partnerships — warm leads. $0 CAC.&quot;</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>The biggest marketing trap: creating content YOU find interesting instead of content your AUDIENCE searches for. Use tools like Ahrefs, Ubersuggest, or Google autocomplete to find what your audience actually searches for. Then create the best answer for those exact queries. Content-market fit &gt; content quality.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
