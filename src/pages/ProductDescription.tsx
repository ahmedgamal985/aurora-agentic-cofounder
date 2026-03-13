import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import layoutStyles from './CommandCenter.module.css'
import styles from './ProductDescription.module.css'

const STORAGE_KEY = 'aurora-tool-data-product-description'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const FIELDS: { id: string; labelEn: string; labelAr: string; descEn: string; limit: number; icon: string }[] = [
  { id: 'whatItIs', labelEn: "What It Is", labelAr: 'ما هو المنتج', descEn: 'Describe your product in one clear sentence. What category does it belong to?', limit: 300, icon: '📦' },
  { id: 'whoItsFor', labelEn: "Who It's For", labelAr: 'لمن هذا المنتج', descEn: "Who is your primary user? Be specific about demographics, role, and context.", limit: 300, icon: '👤' },
  { id: 'coreProblem', labelEn: 'Core Problem Solved', labelAr: 'المشكلة الأساسية المحلولة', descEn: 'What specific pain does your product eliminate? What were users doing before?', limit: 400, icon: '🎯' },
  { id: 'keyFeatures', labelEn: 'Top 5 Features', labelAr: 'أهم 5 ميزات', descEn: 'List the top 5 features that deliver the most value. For each: feature name + what it enables.', limit: 600, icon: '✨' },
  { id: 'howItWorks', labelEn: 'How It Works (3 Steps)', labelAr: 'كيف يعمل (3 خطوات)', descEn: 'Explain how a new user goes from signup to value in 3 simple steps.', limit: 400, icon: '🔄' },
  { id: 'differentiator', labelEn: 'Key Differentiator', labelAr: 'ما يميزك', descEn: "Complete this sentence: 'Unlike [alternatives], our product is the only one that...'", limit: 300, icon: '⭐' },
]

type FormState = Record<string, string>

function loadStored(): Partial<FormState> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

export function ProductDescription() {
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
      const sections = await generateFoundationTool('product-description', startup.toPayload(), contextInput.trim() || undefined)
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
    if (!window.confirm('Clear all product description content? This cannot be undone.')) return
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
            <span>Product Description</span>
          </nav>
          <Link to="/demo/plan" className={styles.backLink} aria-label="Back to Plan">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📄</span>
            <div>
              <h1 className={styles.pageTitle}>Product Description</h1>
              <p className={styles.pageTitleAr}>وصف المنتج</p>
              <p className={styles.pageDesc}>One input below — AI generates what it is, who it’s for, problem solved, top 5 features, how it works, and your differentiator. Auto-saved.</p>
            </div>
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.oneInputSection}>
              <label className={styles.oneInputLabel}>Describe your product</label>
              <p className={styles.oneInputHint}>الفئة، المستخدم، المشكلة، الميزات، كيف يعمل، ما الذي يميزك — اكتب بأي ترتيب، الـ AI يملأ كل الأقسام ويحفظ تلقائياً.</p>
              <textarea className={styles.oneInputTextarea} value={contextInput} onChange={(e) => setContextInput(e.target.value)} placeholder="e.g. B2B SaaS for MENA founders. 47 guided tools, Arabic/English. Replaces consultants and Notion templates. One input → full product description." rows={5} />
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
              <h2 className={styles.outputSectionTitle}>AI-generated product description</h2>
              <p className={styles.outputSectionTitleAr}>وصف المنتج (معتمد على الذكاء الاصطناعي)</p>
              {!Object.values(form).some((v) => (v ?? '').length > 0) ? (
                <p className={styles.outputEmpty}>Generate above to see all 6 sections here. Result will auto-save.</p>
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
              <p className={styles.guideText}>A great product description answers 3 questions in under 30 seconds: What is it? Who is it for? Why should I care? It&apos;s used on your landing page, app stores, pitch deck, investor emails, and everywhere you introduce your product. Get this right and everything else gets easier. Aurora is for women founders and all entrepreneurs.</p>
              <p className={styles.guideTextAr}>وصف المنتج الرائع يجيب على 3 أسئلة. Aurora لمؤسسات الأعمال وجميع الرواد.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Start with what it IS — category + one-line description</li>
                <li>Name the specific person who uses it (not &quot;everyone&quot;)</li>
                <li>Describe the pain BEFORE your product existed</li>
                <li>List features as benefits, not specs — &quot;what it enables&quot; beats &quot;what it does&quot;</li>
                <li>Show the 3-step journey from signup to value</li>
                <li>End with what makes you impossible to ignore</li>
              </ol>
            </div>
            <div className={styles.exampleBlock}>
              <h4 className={styles.exampleTitle}>EXAMPLE</h4>
              <p><strong>What It Is:</strong> &quot;StartupKit is a bilingual (Arabic/English) startup operating system — a web platform with 47 guided tools that takes MENA founders from raw idea to investor-ready startup in 30 days.&quot;</p>
              <p><strong>Who It&apos;s For:</strong> &quot;First-time MENA founders (pre-seed to seed), aged 25-40, non-technical, Arabic-speaking, preparing for accelerators or angel pitches.&quot;</p>
              <p><strong>Core Problem:</strong> &quot;Founders waste 3-6 months cobbling Notion templates, paying $5-10K for consultants, using English-only tools. Most give up before they pitch.&quot;</p>
              <p><strong>Key Differentiator:</strong> &quot;Unlike LivePlan or Notion templates, StartupKit is the only bilingual startup OS built for Arabic-speaking founders, at $49/yr.&quot;</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>The best product descriptions follow the &apos;Mom Test&apos;: can your mom understand what you do after reading it? If she needs a follow-up question, it&apos;s too complicated. Strip jargon, kill adjectives, and lead with the problem you solve — not the technology behind it.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
