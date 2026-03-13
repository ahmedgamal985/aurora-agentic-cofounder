import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import layoutStyles from './CommandCenter.module.css'
import styles from './MVPDefinition.module.css'

const STORAGE_KEY = 'aurora-tool-data-mvp-definition'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const FIELDS: { id: string; labelEn: string; labelAr: string; descEn: string; limit: number; icon: string }[] = [
  { id: 'hypothesis', labelEn: 'Core Hypothesis', labelAr: 'الفرضية الأساسية', descEn: "Complete this: 'We believe that [target users] will [desired action] because [reason].'", limit: 400, icon: '🎯' },
  { id: 'mustHave', labelEn: 'Must-Have Features (Max 5)', labelAr: 'الميزات الضرورية (حد أقصى 5)', descEn: 'What 5 features MUST be in the MVP to test your hypothesis? Be ruthless — cut everything else.', limit: 500, icon: '✅' },
  { id: 'niceToHave', labelEn: 'Nice-to-Have (Post-MVP)', labelAr: 'ميزات مرغوبة (بعد المنتج الأولي)', descEn: 'What features are tempting but should wait until AFTER you validate the MVP?', limit: 400, icon: '📌' },
  { id: 'successMetrics', labelEn: 'Success Metrics (3 Measurable)', labelAr: 'مقاييس النجاح (3 قابلة للقياس)', descEn: 'How will you know the MVP worked? Define 3 specific, measurable success criteria.', limit: 400, icon: '📊' },
  { id: 'timeline', labelEn: 'Build Timeline', labelAr: 'الجدول الزمني للبناء', descEn: 'How many weeks to build and launch the MVP? Break it into phases.', limit: 400, icon: '📅' },
  { id: 'buildApproach', labelEn: 'Build Approach', labelAr: 'نهج البناء', descEn: 'How will you build it? Tech stack, team, tools, build-vs-buy decisions.', limit: 400, icon: '🛠️' },
]

type FormState = Record<string, string>

function loadStored(): Partial<FormState> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

export function MVPDefinition() {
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
      const sections = await generateFoundationTool('mvp-definition', startup.toPayload(), contextInput.trim() || undefined)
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
    if (!window.confirm('Clear all MVP Definition content? This cannot be undone.')) return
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
            <span>MVP Definition</span>
          </nav>
          <Link to="/demo/plan" className={styles.backLink} aria-label="Back to Plan">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>🧪</span>
            <div>
              <h1 className={styles.pageTitle}>MVP Definition</h1>
              <p className={styles.pageTitleAr}>تعريف المنتج الأولي</p>
              <p className={styles.pageDesc}>One input below — AI generates Core Hypothesis, Must-Have Features (max 5), Nice-to-Have, Success Metrics (3), Build Timeline, and Build Approach. Auto-saved and reflected in the dashboard.</p>
            </div>
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.oneInputSection}>
              <label className={styles.oneInputLabel}>Describe your product and MVP</label>
              <p className={styles.oneInputHint}>الفرضية، من هم المستخدمون، ما الإجراء المطلوب، الميزات الضرورية، ما الذي تتركه لما بعد الـ MVP، المقاييس والجدول — اكتب بأي تفاصيل، الـ AI يملأ الأقسام الـ 6 ويحفظ تلقائياً.</p>
              <textarea className={styles.oneInputTextarea} value={contextInput} onChange={(e) => setContextInput(e.target.value)} placeholder="e.g. Bilingual startup OS for MENA founders. We believe first-time founders will pay $49/yr because no Arabic alternative exists and consultants cost 100× more. Must-have: auth, 10 core tools, bilingual UI, auto-generated outputs, Stripe. 8 weeks with no-code + Supabase." rows={5} />
              <div className={styles.oneInputActions}>
                <button type="button" className={styles.generateAllBtn} onClick={handleGenerateAI} disabled={aiLoading}>
                  {aiLoading ? 'Generating…' : 'Generate with AI ✦'}
                </button>
                {Object.values(form).some((v) => (v ?? '').length > 0) && (
                  <span className={styles.savedBadge}>Saved</span>
                )}
                <button type="button" className={styles.deleteBtn} onClick={handleDelete} title="Clear all">Delete</button>
              </div>
            </div>

            <div className={styles.outputSection}>
              <h2 className={styles.outputSectionTitle}>AI-generated MVP Definition</h2>
              <p className={styles.outputSectionTitleAr}>تعريف المنتج الأولي (معتمد على الذكاء الاصطناعي)</p>
              {!Object.values(form).some((v) => (v ?? '').length > 0) ? (
                <p className={styles.outputEmpty}>Generate above to see all 6 sections here. Result will auto-save and connect to your dashboard.</p>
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
              <p className={styles.guideText}>Your MVP isn&apos;t a smaller version of your product — it&apos;s the smallest experiment that tests your riskiest assumption. The goal isn&apos;t to build a product; it&apos;s to learn whether anyone actually wants what you&apos;re building. Ship fast, measure, iterate. Aurora supports women founders and all entrepreneurs.</p>
              <p className={styles.guideTextAr}>المنتج الأولي أصغر تجربة تختبر أخطر افتراض. Aurora يدعم مؤسسات الأعمال وجميع الرواد.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Write your hypothesis FIRST — everything else flows from it</li>
                <li>Apply the &quot;hair on fire&quot; test: is this problem urgent enough that users will tolerate a rough v1?</li>
                <li>Cut features until it hurts — if you&apos;re comfortable, you haven&apos;t cut enough</li>
                <li>Define success metrics BEFORE you build — prevents post-hoc rationalization</li>
                <li>Set a hard deadline — MVPs without deadlines become full products</li>
                <li>Choose the fastest build approach that still tests the hypothesis</li>
              </ol>
            </div>
            <div className={styles.exampleBlock}>
              <h4 className={styles.exampleTitle}>EXAMPLE (Hypothesis)</h4>
              <p>&quot;We believe that first-time MENA founders (pre-seed, non-technical, Arabic-speaking) will pay $49/yr for a guided bilingual startup OS because no bilingual alternative exists and hiring a consultant costs 100× more.&quot;</p>
              <h4 className={styles.exampleTitle}>EXAMPLE (Success Metrics)</h4>
              <p>&quot;1. 500 signups in first 30 days (organic only). 2. 10% free-to-paid conversion (50 paying users). 3. 40%+ weekly retention.&quot;</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>The #1 MVP mistake: building what users SAY they want instead of testing what they DO. Don&apos;t ask &quot;Would you use this?&quot; (everyone says yes). Instead, put up a pricing page and see if anyone clicks &quot;Buy.&quot; A landing page with a payment button is the fastest MVP possible.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
