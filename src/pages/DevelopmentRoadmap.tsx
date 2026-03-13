import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import layoutStyles from './CommandCenter.module.css'
import styles from './DevelopmentRoadmap.module.css'

const STORAGE_KEY = 'aurora-tool-data-development-roadmap'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const FIELDS: { id: string; labelEn: string; labelAr: string; descEn: string; limit: number; icon: string }[] = [
  { id: 'q1Features', labelEn: 'Q1: Core / MVP Features', labelAr: 'الربع 1: ميزات أساسية / MVP', descEn: 'What core features ship in Q1? These should deliver your minimum viable product.', limit: 600, icon: '📦' },
  { id: 'q2Features', labelEn: 'Q2: Growth Features', labelAr: 'الربع 2: ميزات النمو', descEn: 'What features drive user growth and engagement in Q2?', limit: 600, icon: '📈' },
  { id: 'q3Features', labelEn: 'Q3: Scale Features', labelAr: 'الربع 3: ميزات التوسع', descEn: 'What features help you scale and expand in Q3?', limit: 600, icon: '⚡' },
  { id: 'q4Features', labelEn: 'Q4: Expansion Features', labelAr: 'الربع 4: ميزات التمدد', descEn: 'What features position you for the next year? Think expansion and defensibility.', limit: 600, icon: '🌐' },
  { id: 'techStack', labelEn: 'Tech Stack', labelAr: 'المكدس التقني', descEn: 'What technologies power your product? Frontend, backend, infra, third-party services.', limit: 400, icon: '🛠️' },
  { id: 'techDebt', labelEn: 'Tech Debt & Migration Plan', labelAr: 'الديون التقنية وخطة الترحيل', descEn: 'What technical debt exists? What migrations are planned? How will you manage quality?', limit: 500, icon: '📋' },
]

type FormState = Record<string, string>

function loadStored(): Partial<FormState> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

export function DevelopmentRoadmap() {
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
      const sections = await generateFoundationTool('development-roadmap', startup.toPayload(), contextInput.trim() || undefined)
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
    if (!window.confirm('Clear all Development Roadmap content? This cannot be undone.')) return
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
            <span>Development Roadmap</span>
          </nav>
          <Link to="/demo/plan" className={styles.backLink} aria-label="Back to Plan">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>🗓️</span>
            <div>
              <h1 className={styles.pageTitle}>Development Roadmap</h1>
              <p className={styles.pageTitleAr}>خطة التطوير</p>
              <p className={styles.pageDesc}>One input below — AI builds a full roadmap: Q1 (Core/MVP), Q2 (Growth), Q3 (Scale), Q4 (Expansion), Tech Stack, Tech Debt &amp; Migration. Auto-saved.</p>
            </div>
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.oneInputSection}>
              <label className={styles.oneInputLabel}>Describe your product and development vision</label>
              <p className={styles.oneInputHint}>المنتج، الربع الأول والثاني والثالث والرابع، التقنيات، الديون التقنية — اكتب بأي تفاصيل، الـ AI يبني خطة تطوير كاملة ويحفظ تلقائياً.</p>
              <textarea className={styles.oneInputTextarea} value={contextInput} onChange={(e) => setContextInput(e.target.value)} placeholder="e.g. Bilingual startup OS. Q1: auth, 10 tools, bilingual UI, Stripe. Q2: AI advisor, PDF export, investor CRM. Q3: team collaboration, API. Q4: mobile app, marketplace. Stack: React, Supabase, Stripe, Vercel." rows={5} />
              <div className={styles.oneInputActions}>
                <button type="button" className={styles.generateAllBtn} onClick={handleGenerateAI} disabled={aiLoading}>
                  {aiLoading ? 'Generating…' : 'Generate full roadmap with AI ✦'}
                </button>
                {Object.values(form).some((v) => (v ?? '').length > 0) && (
                  <span className={styles.savedBadge}>Saved</span>
                )}
                <button type="button" className={styles.deleteBtn} onClick={handleDelete} title="Clear all">Delete</button>
              </div>
            </div>

            <div className={styles.outputSection}>
              <h2 className={styles.outputSectionTitle}>AI-generated Development Roadmap</h2>
              <p className={styles.outputSectionTitleAr}>خطة التطوير (معتمدة على الذكاء الاصطناعي)</p>
              {!Object.values(form).some((v) => (v ?? '').length > 0) ? (
                <p className={styles.outputEmpty}>Generate above to see Q1–Q4, Tech Stack, and Tech Debt sections here. Result will auto-save.</p>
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
              <p className={styles.guideText}>Your Development Roadmap translates your product vision into a sequenced plan of what to build and when. It uses MoSCoW (Must/Should/Could/Won&apos;t) or RICE (Reach, Impact, Confidence, Effort) to prioritize ruthlessly. This keeps engineering focused and stakeholders aligned.</p>
              <p className={styles.guideTextAr}>خارطة التطوير تترجم رؤيتك إلى خطة متسلسلة لما تبنيه ومتى. تستخدم أطر الأولويات لضمان التركيز.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li><strong>Q1 = MVP only</strong> — ship the smallest thing that tests your hypothesis</li>
                <li><strong>Q2 = Growth features</strong> — what drives retention and word-of-mouth</li>
                <li><strong>Q3 = Scale features</strong> — what enables 10× more users without 10× more effort</li>
                <li><strong>Q4 = Expansion</strong> — new markets, new products, defensibility moats</li>
                <li>Document your tech stack — investors and future hires need this</li>
                <li>Be honest about tech debt — ignoring it now means rewriting later</li>
              </ol>
            </div>
            <div className={styles.exampleBlock}>
              <h4 className={styles.exampleTitle}>EXAMPLE (Q1)</h4>
              <p>&quot;1. User auth + startup profile onboarding. 2. 10 Foundation tools with guided prompts and auto-save. 3. Full bilingual UI. 4. Auto-generated outputs. 5. Stripe integration (free/Solo/Lifetime). 6. Landing page + Product Hunt prep.&quot;</p>
              <h4 className={styles.exampleTitle}>EXAMPLE (Tech Stack)</h4>
              <p>&quot;Frontend: React 18 + TypeScript + Tailwind. Backend: Supabase (PostgreSQL, Auth, Edge Functions). Payments: Stripe. AI: OpenAI API. Hosting: Vercel + Supabase Cloud.&quot;</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Use the RICE framework to prioritize features: Reach (how many users?) × Impact (how much value?) × Confidence (how sure are you?) ÷ Effort (how long?). A feature that reaches 1,000 users with high impact in 1 week beats a feature that reaches 100 users with medium impact in 4 weeks. Always do the math.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
