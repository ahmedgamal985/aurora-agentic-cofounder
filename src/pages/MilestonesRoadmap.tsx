import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import layoutStyles from './CommandCenter.module.css'
import styles from './MilestonesRoadmap.module.css'

const STORAGE_KEY = 'aurora-tool-data-milestones-roadmap'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const FIELDS: { id: string; labelEn: string; labelAr: string; descEn: string; descAr: string; limit: number; icon: string }[] = [
  { id: 'month1to3', labelEn: 'Months 1-3 (Foundation)', labelAr: 'الأشهر 1-3 (التأسيس)', descEn: 'What must you achieve in the first 90 days? List 3-5 milestones.', descAr: 'ما الذي يجب تحقيقه في أول 90 يوماً؟ اذكر 3-5 مراحل.', limit: 500, icon: '🏗' },
  { id: 'month4to6', labelEn: 'Months 4-6 (Traction)', labelAr: 'الأشهر 4-6 (الجذب)', descEn: 'What milestones prove product-market fit? List 3-5.', descAr: 'ما المراحل التي تثبت ملاءمة المنتج للسوق؟ اذكر 3-5.', limit: 500, icon: '📈' },
  { id: 'month7to9', labelEn: 'Months 7-9 (Growth)', labelAr: 'الأشهر 7-9 (النمو)', descEn: 'What milestones show you can scale? List 3-5.', descAr: 'ما المراحل التي تظهر قدرتك على التوسع؟ اذكر 3-5.', limit: 500, icon: '🚀' },
  { id: 'month10to12', labelEn: 'Months 10-12 (Scale)', labelAr: 'الأشهر 10-12 (التوسع)', descEn: 'What does your startup look like at month 12? List 3-5 milestones.', descAr: 'كيف ستبدو شركتك في الشهر 12؟ اذكر 3-5 مراحل.', limit: 500, icon: '🎯' },
  { id: 'northStar', labelEn: 'North Star Metric', labelAr: 'المقياس الأساسي', descEn: 'What single metric best captures the value you deliver to customers?', descAr: 'ما المقياس الواحد الذي يلخص القيمة التي تقدمها لعملائك؟', limit: 300, icon: '⭐' },
]

type FormState = Record<string, string>

function loadStored(): Partial<FormState> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

export function MilestonesRoadmap() {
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
    const input = contextInput.trim()
    setAiError(null)
    setAiLoading(true)
    try {
      const sections = await generateFoundationTool('milestones-roadmap', startup.toPayload(), input || undefined)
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
    if (!window.confirm('Clear all milestones & roadmap content? This cannot be undone.')) return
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
              <Link key={s.id} to={s.id === '01' ? '/demo/foundation' : s.id === '02' ? '/demo/plan' : s.id === '03' ? '/demo/launch' : '/demo/grow'} className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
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
            <span>Milestones &amp; Roadmap</span>
          </nav>
          <Link to="/demo/plan" className={styles.backLink} aria-label="Back to Plan">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>🗺</span>
            <div>
              <h1 className={styles.pageTitle}>Milestones &amp; Roadmap</h1>
              <p className={styles.pageTitleAr}>خارطة الطريق والمراحل</p>
              <p className={styles.pageDesc}>One input below — AI generates your 12-month milestones (Foundation, Traction, Growth, Scale) and North Star metric. Auto-saved.</p>
            </div>
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.oneInputSection}>
              <label className={styles.oneInputLabel}>Describe your startup or roadmap</label>
              <p className={styles.oneInputHint}>الشركة، المنتج، السوق، أهداف الـ 12 شهر، المقياس الأهم — اكتب بأي ترتيب، الـ AI يبني المراحل الأربع + المقياس الأساسي ويحفظ تلقائياً.</p>
              <textarea className={styles.oneInputTextarea} value={contextInput} onChange={(e) => setContextInput(e.target.value)} placeholder="e.g. B2B SaaS for MENA founders. MVP in 3 months, 500 users by month 6, $20K MRR by month 9, seed round by month 12. North Star: tools completed per founder." rows={5} />
              <div className={styles.oneInputActions}>
                <button type="button" className={styles.generateAllBtn} onClick={handleGenerateAI} disabled={aiLoading}>
                  {aiLoading ? 'Generating…' : 'Generate roadmap with AI ✦'}
                </button>
                {Object.values(form).some((v) => (v ?? '').length > 0) && (
                  <span className={styles.savedBadge}>Saved</span>
                )}
                <button type="button" className={styles.deleteBtn} onClick={handleDelete} title="Clear all">Delete</button>
              </div>
            </div>

            <div className={styles.outputSection}>
              <h2 className={styles.outputSectionTitle}>AI-generated milestones &amp; roadmap</h2>
              <p className={styles.outputSectionTitleAr}>المراحل وخارطة الطريق (معتمدة على الذكاء الاصطناعي)</p>
              {!Object.values(form).some((v) => (v ?? '').length > 0) ? (
                <p className={styles.outputEmpty}>Generate above to see your 4 quarters + North Star here. Result will auto-save.</p>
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
              <p className={styles.guideText}>Your Milestones &amp; Roadmap turns your vision into a concrete, time-bound plan. It shows investors you think in stages and have realistic expectations. It also keeps YOU accountable — vague goals produce vague results.</p>
              <p className={styles.guideTextAr}>خارطة الطريق تحول رؤيتك إلى خطة ملموسة ومحددة بالوقت. تُظهر للمستثمرين أنك تفكر بمراحل ولديك توقعات واقعية.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Work backwards from Month 12 — what does success look like?</li>
                <li>Break into 4 quarters, each with a clear theme</li>
                <li>Each milestone should be measurable (numbers, not feelings)</li>
                <li>Include product, revenue, user, AND team milestones</li>
                <li>Pick ONE North Star Metric that represents customer value</li>
              </ol>
            </div>
            <div className={styles.exampleBlock}>
              <h4 className={styles.exampleTitle}>EXAMPLE</h4>
              <p><strong>Months 1-3:</strong> &quot;1. MVP live + Product Hunt launch (top 5 of day) 2. 500 signups, 50 paying users 3. $2,450 MRR 4. 3 accelerator partnerships 5. 10 user testimonials collected&quot;</p>
              <p><strong>Months 4-6:</strong> &quot;1. 2,000 total users, 200 paying 2. $8K MRR 3. NPS &gt; 50 4. AI advisor feature launched 5. First corporate inquiry&quot;</p>
              <p><strong>Months 7-9:</strong> &quot;1. 5,000 users, 500 paying 2. $20K MRR 3. Team/Enterprise plan launched 4. UAE and Egypt expansion 5. Seed deck ready&quot;</p>
              <p><strong>Months 10-12:</strong> &quot;1. 10,000 users, 1,000 paying ($40K MRR) 2. Seed closed ($500K) 3. 3 full-time hires 4. Saudi, UAE, Egypt 5. Featured in TechCrunch MENA&quot;</p>
              <p><strong>North Star:</strong> &quot;Tools Completed Per Founder — captures engagement, value delivery, and retention in one number.&quot;</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Investors don&apos;t expect you to hit every milestone exactly. What they want to see is that you think in testable hypotheses: &apos;If we do X by Month 3, we&apos;ll know Y is true.&apos; That shows maturity. Missed milestones with clear learnings &gt; hit milestones with no insight.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
