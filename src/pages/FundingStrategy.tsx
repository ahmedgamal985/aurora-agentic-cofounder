import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import layoutStyles from './CommandCenter.module.css'
import styles from './FundingStrategy.module.css'

const STORAGE_KEY = 'aurora-tool-data-funding-strategy'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const FIELDS: { id: string; labelEn: string; labelAr: string; descEn: string; limit: number; icon: string }[] = [
  { id: 'fundingStage', labelEn: 'Current & Target Stage', labelAr: 'المرحلة الحالية والمستهدفة', descEn: 'What stage are you at now? What stage are you raising for?', limit: 300, icon: '📍' },
  { id: 'raiseAmount', labelEn: 'Raise Amount & Valuation', labelAr: 'مبلغ الجمع والتقييم', descEn: 'How much are you raising? At what valuation? How did you arrive at this number?', limit: 400, icon: '💵' },
  { id: 'useOfFunds', labelEn: 'Use of Funds (% Breakdown)', labelAr: 'استخدام الأموال (التوزيع %)', descEn: 'How will you spend the money? Break down by category with percentages.', limit: 500, icon: '📊' },
  { id: 'investorCriteria', labelEn: 'Ideal Investor Profile', labelAr: 'ملف المستثمر المثالي', descEn: 'What does your ideal investor look like? Beyond money — what value do they add?', limit: 500, icon: '🤝' },
  { id: 'timeline', labelEn: 'Fundraising Timeline', labelAr: 'الجدول الزمني لجمع التمويل', descEn: 'Map your fundraising process from preparation to close.', limit: 500, icon: '📅' },
  { id: 'terms', labelEn: 'Deal Structure & Terms', labelAr: 'هيكل الصفقة والشروط', descEn: 'What deal structure are you offering? SAFE, equity, convertible note? Key terms.', limit: 400, icon: '📜' },
]

type FormState = Record<string, string>

function loadStored(): Partial<FormState> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

export function FundingStrategy() {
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
      const sections = await generateFoundationTool('funding-strategy', startup.toPayload(), contextInput.trim() || undefined)
      const next: FormState = { ...form }
      sections.forEach((s) => {
        if (s.id && next.hasOwnProperty(s.id)) {
          const f = FIELDS.find((x) => x.id === s.id)
          next[s.id] = (s.content || '').slice(0, f?.limit ?? 500)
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
    if (!window.confirm('Clear all Funding Strategy content? This cannot be undone.')) return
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
            <span>Funding Strategy</span>
          </nav>
          <Link to="/demo/plan" className={styles.backLink} aria-label="Back to Plan">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>💵</span>
            <div>
              <h1 className={styles.pageTitle}>Funding Strategy</h1>
              <p className={styles.pageTitleAr}>خطة التمويل</p>
              <p className={styles.pageDesc}>One input below — AI builds Current & Target Stage, Raise Amount & Valuation, Use of Funds, Ideal Investor Profile, Fundraising Timeline, Deal Structure & Terms. Auto-saved. Interactive cards.</p>
            </div>
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.oneInputSection}>
              <label className={styles.oneInputLabel}>Describe your fundraising context</label>
              <p className={styles.oneInputHint}>المرحلة الحالية، المبلغ المستهدف، التقييم، نوع المستثمر المثالي، الجدول الزمني، الشروط — اكتب بأي تفاصيل، الـ AI يبني خطة تمويل كاملة ويحفظ تلقائياً.</p>
              <textarea className={styles.oneInputTextarea} value={contextInput} onChange={(e) => setContextInput(e.target.value)} placeholder="e.g. Pre-seed, raising $500K at $3M valuation. 18 months runway. Use: 40% engineering, 30% growth, 20% product, 10% ops. Ideal: MENA-focused angel/micro-VC, SaaS experience. SAFE, $3M cap, 20% discount. Close in 3-4 months." rows={5} />
              <div className={styles.oneInputActions}>
                <button type="button" className={styles.generateAllBtn} onClick={handleGenerateAI} disabled={aiLoading}>
                  {aiLoading ? 'Generating…' : 'Generate full funding strategy with AI ✦'}
                </button>
                {hasContent && <span className={styles.savedBadge}>Saved</span>}
                <button type="button" className={styles.deleteBtn} onClick={handleDelete} title="Clear all">Delete</button>
              </div>
            </div>

            <div className={styles.outputSection}>
              <h2 className={styles.outputSectionTitle}>AI-generated Funding Strategy</h2>
              <p className={styles.outputSectionTitleAr}>خطة التمويل (معتمدة على الذكاء الاصطناعي)</p>
              {!hasContent ? (
                <p className={styles.outputEmpty}>Generate above to see Stage, Raise & Valuation, Use of Funds, Investor Profile, Timeline, and Deal Terms. Result will auto-save and cards will animate in.</p>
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
              <p className={styles.guideText}>Your Funding Strategy is the business plan for your fundraise. It covers how much you need, at what price, from whom, on what terms, and on what timeline. A good funding strategy means you raise efficiently (3-4 months) instead of desperately (12+ months). Plan the raise like you&apos;d plan a product launch.</p>
              <p className={styles.guideTextAr}>استراتيجية التمويل هي خطة عمل لجمع التمويل. تغطي كم تحتاج، بأي سعر، ممن، بأي شروط، وفي أي جدول زمني.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Calculate how much you NEED (18 months runway minimum), not how much you WANT</li>
                <li>Set valuation based on comparable deals, not vanity — check AngelList and MAGNiTT for MENA benchmarks</li>
                <li>Build a target list of 50+ investors — you&apos;ll need 10:1 meeting-to-close ratio</li>
                <li>Choose SAFE for pre-seed (faster, simpler) — save equity rounds for seed+</li>
                <li>Create a fundraising timeline with weekly targets</li>
                <li>Know your walk-away terms — desperation leads to bad deals</li>
              </ol>
            </div>
            <div className={styles.exampleBlock}>
              <h4 className={styles.exampleTitle}>EXAMPLE (Stage)</h4>
              <p>Current: Bootstrapped, MVP live, $2,450 MRR. Target: Pre-seed Q2 2026. Angel syndicates, micro-VCs ($100K–$1M checks).</p>
              <h4 className={styles.exampleTitle}>EXAMPLE (Terms)</h4>
              <p>SAFE, $3M valuation cap, 20% discount. Pro-rata for $50K+. No board at pre-seed. Rolling close: first $200K by Month 2.</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Raise 18 months of runway minimum — not 12. It takes 3-4 months to raise, so with 12 months you only have 8-9 months to hit milestones before raising again. With 18 months, you get 14 months of building time. The math: [Raise amount] ÷ [Monthly burn] ≥ 18. If it&apos;s less, either raise more or cut burn.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
