import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import layoutStyles from './CommandCenter.module.css'
import styles from './RiskAssessment.module.css'

const STORAGE_KEY = 'aurora-tool-data-risk-assessment'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const FIELDS: { id: string; labelEn: string; labelAr: string; descEn: string; limit: number; icon: string }[] = [
  { id: 'marketRisks', labelEn: 'Market Risks', labelAr: 'مخاطر السوق', descEn: 'What could go wrong with demand, competition, or timing? List 2-3 risks.', limit: 400, icon: '📉' },
  { id: 'productRisks', labelEn: 'Product Risks', labelAr: 'مخاطر المنتج', descEn: 'What could go wrong with building, scaling, or dependencies?', limit: 400, icon: '🔧' },
  { id: 'financialRisks', labelEn: 'Financial Risks', labelAr: 'مخاطر مالية', descEn: 'What could go wrong with runway, revenue, or costs?', limit: 400, icon: '💰' },
  { id: 'teamRisks', labelEn: 'Team Risks', labelAr: 'مخاطر الفريق', descEn: 'What could go wrong with hiring, retention, or capability gaps?', limit: 400, icon: '👥' },
  { id: 'regulatoryRisks', labelEn: 'Regulatory & Legal Risks', labelAr: 'مخاطر تنظيمية وقانونية', descEn: 'What regulatory, legal, or compliance risks exist?', limit: 400, icon: '⚖️' },
  { id: 'mitigationPlan', labelEn: 'Top 3 Risks + Mitigation Actions', labelAr: 'أهم 3 مخاطر + إجراءات التخفيف', descEn: 'Pick your top 3 risks (highest probability × impact). For each, write a specific mitigation plan.', limit: 600, icon: '🛡️' },
]

type FormState = Record<string, string>

function loadStored(): Partial<FormState> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

export function RiskAssessment() {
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
      const sections = await generateFoundationTool('risk-assessment', startup.toPayload(), contextInput.trim() || undefined)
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
    if (!window.confirm('Clear all Risk Assessment content? This cannot be undone.')) return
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
            <span>Risk Assessment</span>
          </nav>
          <Link to="/demo/plan" className={styles.backLink} aria-label="Back to Plan">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>⚠️</span>
            <div>
              <h1 className={styles.pageTitle}>Risk Assessment</h1>
              <p className={styles.pageTitleAr}>تقييم المخاطر</p>
              <p className={styles.pageDesc}>One input below — AI builds Market, Product, Financial, Team, Regulatory risks + Top 3 Risks & Mitigation. Auto-saved. Interactive cards.</p>
            </div>
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.oneInputSection}>
              <label className={styles.oneInputLabel}>Describe your startup and risk context</label>
              <p className={styles.oneInputHint}>المنتج، السوق، الفريق، التمويل، الامتثال — اكتب بأي تفاصيل، الـ AI يبني تقييم مخاطر كامل (5 فئات + أهم 3 مخاطر وخطة تخفيف) ويحفظ تلقائياً.</p>
              <textarea className={styles.oneInputTextarea} value={contextInput} onChange={(e) => setContextInput(e.target.value)} placeholder="e.g. B2B SaaS for MENA founders. Competitors: Notion, LivePlan. Solo founder, hiring CTO. Pre-seed raise in 6 months. Data in Saudi — NDMO considerations. Main worries: fundraise delay, CTO hire, burnout." rows={5} />
              <div className={styles.oneInputActions}>
                <button type="button" className={styles.generateAllBtn} onClick={handleGenerateAI} disabled={aiLoading}>
                  {aiLoading ? 'Generating…' : 'Generate full risk assessment with AI ✦'}
                </button>
                {hasContent && <span className={styles.savedBadge}>Saved</span>}
                <button type="button" className={styles.deleteBtn} onClick={handleDelete} title="Clear all">Delete</button>
              </div>
            </div>

            <div className={styles.outputSection}>
              <h2 className={styles.outputSectionTitle}>AI-generated Risk Assessment</h2>
              <p className={styles.outputSectionTitleAr}>تقييم المخاطر (معتمد على الذكاء الاصطناعي)</p>
              {!hasContent ? (
                <p className={styles.outputEmpty}>Generate above to see Market, Product, Financial, Team, Regulatory risks and Top 3 + Mitigation. Result will auto-save and cards will animate in.</p>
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
              <p className={styles.guideText}>Risk Assessment isn&apos;t about being pessimistic — it&apos;s about being prepared. Investors EXPECT you to know your risks. A founder who says &apos;we have no risks&apos; is a red flag. A founder who says &apos;here are our 3 biggest risks and here&apos;s how we&apos;re mitigating them&apos; gets funded. Use the probability × impact matrix to prioritize.</p>
              <p className={styles.guideTextAr}>تقييم المخاطر ليس تشاؤماً — إنه استعداد. المستثمرون يتوقعون منك معرفة مخاطرك.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Brainstorm risks across 5 categories: market, product, financial, team, regulatory</li>
                <li>Rate each risk: probability (1-5) × impact (1-5) = priority score</li>
                <li>Focus mitigation on the top 3 highest-scoring risks</li>
                <li>Use the pre-mortem technique: imagine your startup failed — what went wrong?</li>
                <li>Each mitigation needs a specific ACTION, owner, and timeline</li>
                <li>Review and update risks monthly — new risks emerge as you grow</li>
              </ol>
            </div>
            <div className={styles.exampleBlock}>
              <h4 className={styles.exampleTitle}>EXAMPLE (Market)</h4>
              <p>MENA ecosystem grows slower; Notion launches Arabic (P:3, I:3); founders unwilling to pay (P:2, I:5).</p>
              <h4 className={styles.exampleTitle}>EXAMPLE (Mitigation)</h4>
              <p>RISK: Can&apos;t hire CTO → Start recruiting 3 months ahead, fractional CTO as bridge. Owner: CEO. RISK: Burnout → VA for admin, boundaries, founder peer group.</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Investors respect founders who name their risks honestly — it shows maturity and self-awareness. But always pair every risk with a specific mitigation action. &apos;We might not find a CTO&apos; is scary. &apos;We might not find a CTO, so we&apos;ve started a 3-month recruiting pipeline and engaged a fractional CTO as bridge&apos; is investable. Risk + mitigation = confidence.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
