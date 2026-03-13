import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import layoutStyles from './CommandCenter.module.css'
import styles from './PitchDeck.module.css'

const STORAGE_KEY = 'aurora-tool-data-pitch-deck'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const FIELDS: { id: string; labelEn: string; labelAr: string; descEn: string; limit: number; icon: string }[] = [
  { id: 'cover', labelEn: 'Slide 1: Cover', labelAr: 'الشريحة 1: الغلاف', descEn: 'Company name, tagline, your name & title, and contact info.', limit: 300, icon: '📄' },
  { id: 'problem', labelEn: 'Slide 2: Problem', labelAr: 'الشريحة 2: المشكلة', descEn: 'What problem are you solving? Make it emotional and relatable. Use data if possible.', limit: 500, icon: '🎯' },
  { id: 'solution', labelEn: 'Slide 3: Solution', labelAr: 'الشريحة 3: الحل', descEn: 'How does your product solve this problem? Show, don\'t tell. Include a product screenshot or demo description.', limit: 500, icon: '💡' },
  { id: 'marketSize', labelEn: 'Slide 4: Market Size', labelAr: 'الشريحة 4: حجم السوق', descEn: 'TAM, SAM, SOM with sources. Show the funnel from total market to your target.', limit: 400, icon: '📊' },
  { id: 'businessModel', labelEn: 'Slide 5: Business Model', labelAr: 'الشريحة 5: نموذج العمل', descEn: 'How do you make money? Pricing tiers, unit economics, LTV:CAC.', limit: 400, icon: '💰' },
  { id: 'traction', labelEn: 'Slide 6: Traction', labelAr: 'الشريحة 6: الجذب', descEn: 'What proof do you have that this works? Users, revenue, growth rate, testimonials, partnerships.', limit: 500, icon: '📈' },
  { id: 'competition', labelEn: 'Slide 7: Competition', labelAr: 'الشريحة 7: المنافسة', descEn: 'Who are your competitors? Use a 2×2 matrix or comparison table. Show your unique positioning.', limit: 500, icon: '⚔️' },
  { id: 'team', labelEn: 'Slide 8: Team', labelAr: 'الشريحة 8: الفريق', descEn: 'Who is building this? Highlight relevant experience, domain expertise, and why THIS team wins.', limit: 400, icon: '👥' },
  { id: 'financials', labelEn: 'Slide 9: Financials', labelAr: 'الشريحة 9: البيانات المالية', descEn: '3-year revenue projections, key assumptions, and path to profitability.', limit: 400, icon: '📉' },
  { id: 'theAsk', labelEn: 'Slide 10: The Ask', labelAr: 'الشريحة 10: الطلب', descEn: 'How much are you raising? At what valuation? What will you use it for?', limit: 400, icon: '🤝' },
  { id: 'vision', labelEn: 'Slide 11: Vision', labelAr: 'الشريحة 11: الرؤية', descEn: 'Where is this company in 5 years? What\'s the big, audacious goal?', limit: 300, icon: '🔭' },
  { id: 'contact', labelEn: 'Slide 12: Contact & CTA', labelAr: 'الشريحة 12: التواصل', descEn: 'How can investors reach you? Include a clear call-to-action.', limit: 300, icon: '📞' },
]

type FormState = Record<string, string>

function loadStored(): Partial<FormState> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

export function PitchDeck() {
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
      const sections = await generateFoundationTool('pitch-deck', startup.toPayload(), contextInput.trim() || undefined)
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
    if (!window.confirm('Clear all pitch deck content? This cannot be undone.')) return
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
            <span>Pitch Deck</span>
          </nav>
          <Link to="/demo/plan" className={styles.backLink} aria-label="Back to Plan">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📑</span>
            <div>
              <h1 className={styles.pageTitle}>Pitch Deck</h1>
              <p className={styles.pageTitleAr}>عرض المستثمرين</p>
              <p className={styles.pageDesc}>One input below — AI generates all 12 slides: Cover, Problem, Solution, Market, Business Model, Traction, Competition, Team, Financials, The Ask, Vision, Contact. Auto-saved.</p>
            </div>
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.oneInputSection}>
              <label className={styles.oneInputLabel}>Describe your startup and pitch</label>
              <p className={styles.oneInputHint}>اسم الشركة، المشكلة، الحل، السوق، النموذج، الجذب، المنافسة، الفريق، التوقعات، المبلغ المطلوب، الرؤية — اكتب بأي تفاصيل، الـ AI يملأ الـ 12 شريحة ويحفظ تلقائياً.</p>
              <textarea className={styles.oneInputTextarea} value={contextInput} onChange={(e) => setContextInput(e.target.value)} placeholder="e.g. B2B SaaS for MENA founders. 90% fail before first pitch — no structured path, English-only tools, consultants $5–10K. We offer 47 guided tools, bilingual, $49/yr. TAM $4.2B, raising $500K at $3M." rows={5} />
              <div className={styles.oneInputActions}>
                <button type="button" className={styles.generateAllBtn} onClick={handleGenerateAI} disabled={aiLoading}>
                  {aiLoading ? 'Generating…' : 'Generate 12 slides with AI ✦'}
                </button>
                {Object.values(form).some((v) => (v ?? '').length > 0) && (
                  <span className={styles.savedBadge}>Saved</span>
                )}
                <button type="button" className={styles.deleteBtn} onClick={handleDelete} title="Clear all">Delete</button>
              </div>
            </div>

            <div className={styles.outputSection}>
              <h2 className={styles.outputSectionTitle}>AI-generated pitch deck (12 slides)</h2>
              <p className={styles.outputSectionTitleAr}>عرض المستثمرين (12 شريحة — معتمد على الذكاء الاصطناعي)</p>
              {!Object.values(form).some((v) => (v ?? '').length > 0) ? (
                <p className={styles.outputEmpty}>Generate above to see all 12 slides here. Result will auto-save.</p>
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
              <p className={styles.guideText}>Your pitch deck is the single most important fundraising asset. It tells a compelling story in 12 slides that takes an investor from &quot;I&apos;m curious&quot; to &quot;Let&apos;s schedule a call.&quot; Every slide has a job — no filler, no fluff. Aurora is built for women founders and all entrepreneurs.</p>
              <p className={styles.guideTextAr}>عرض المستثمرين هو أهم أداة لجمع التمويل. Aurora مصمم لمؤسسات الأعمال وجميع الرواد.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li><strong>Cover:</strong> Hook them with a memorable tagline — not your mission statement</li>
                <li><strong>Problem → Solution:</strong> Tell a story, not a feature list. Make them feel the pain first</li>
                <li><strong>Market + Business Model:</strong> Prove the opportunity is big enough AND you know how to capture it</li>
                <li><strong>Traction:</strong> Show momentum — even pre-revenue metrics count (signups, waitlist, LOIs)</li>
                <li><strong>Team:</strong> &quot;Why are YOU the team to win?&quot; &gt; impressive resumes</li>
                <li><strong>The Ask:</strong> Be specific about amount, valuation, and use of funds — vagueness kills deals</li>
              </ol>
            </div>
            <div className={styles.exampleBlock}>
              <h4 className={styles.exampleTitle}>EXAMPLE (Cover)</h4>
              <p>&quot;Aurora — Your Agentic Co-Founder. Sara Al-Rashid, CEO &amp; Founder. sara@aurora.demo | @aurora_founder. Pre-Seed Round — Q2 2026&quot;</p>
              <h4 className={styles.exampleTitle}>EXAMPLE (The Ask)</h4>
              <p>&quot;Raising: $500K pre-seed at $3M pre-money. Use of funds: 40% Engineering, 30% Growth, 20% Product, 10% Operations.&quot;</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Investors spend an average of 3 minutes and 44 seconds on a pitch deck (DocSend data). That&apos;s ~19 seconds per slide. Your Problem and Solution slides get the most attention — make them visceral. If an investor doesn&apos;t FEEL the problem, they&apos;ll never get excited about the solution.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
