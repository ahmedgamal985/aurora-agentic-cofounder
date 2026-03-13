import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { AiResultCards } from '../components/AiResultCards'
import { ToolInputBlock } from '../components/ToolInputBlock'
import toolLayoutStyles from '../components/AiToolLayout.module.css'
import { useFoundationAI } from '../hooks/useFoundationAI'
import layoutStyles from './CommandCenter.module.css'
import styles from './ContentStrategy.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const DISPLAY_SECTIONS = [
  { id: 'contentPillars', title: 'Content Pillars (3-5 Topics)', titleAr: 'أعمدة المحتوى (3-5 مواضيع)' },
  { id: 'contentFormats', title: 'Content Formats', titleAr: 'أشكال المحتوى' },
  { id: 'publishingCadence', title: 'Publishing Cadence', titleAr: 'وتيرة النشر' },
  { id: 'distributionPlan', title: 'Distribution Plan', titleAr: 'خطة التوزيع' },
  { id: 'contentCalendar', title: 'First 30 Days Content', titleAr: 'محتوى أول 30 يوم' },
  { id: 'contentMetrics', title: 'Content Metrics', titleAr: 'مقاييس المحتوى' },
]

const INITIAL_VALUES: Record<string, string> = {}

export function ContentStrategy() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('content-strategy', INITIAL_VALUES)
  const hasContent = DISPLAY_SECTIONS.some((s) => (values[s.id] ?? '').trim().length > 0)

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
              <Link key={s.id} to={s.id === '01' ? '/demo/foundation' : s.id === '02' ? '/demo/plan' : s.id === '03' ? '/demo/launch' : '/demo/grow'} className={s.id === '03' ? layoutStyles.navItemActive : layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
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
            <Link to="/demo/launch" className={styles.breadcrumbLink}>Launch</Link>
            <span className={styles.breadcrumbSep}>/</span>
            <span>Content Strategy</span>
          </nav>
          <Link to="/demo/launch" className={styles.backLink} aria-label="Back to Launch">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📝</span>
            <div>
              <h1 className={styles.pageTitle}>Content Strategy</h1>
              <p className={styles.pageTitleAr}>خطة المحتوى</p>
              <p className={styles.pageDesc}>Content Strategy is your engine for building audience, authority, and organic acquisition. Answer the question below; AI builds pillars, formats, cadence, distribution plan, first 30 days calendar, and metrics. Dashboard context is used automatically.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="content-strategy" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                <AiResultCards sections={DISPLAY_SECTIONS} values={values} onClear={clearSaved} />
                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="content-strategy" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>
              </>
            )}
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Content Strategy is your engine for building audience, authority, and organic acquisition. It defines what you&apos;ll create, where you&apos;ll publish, and how you&apos;ll measure success. Great content compounds — one viral thread can drive signups for months.</p>
              <p className={styles.guideTextAr}>استراتيجية المحتوى هي محركك لبناء الجمهور والسلطة والاكتساب العضوي.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Pick 3-5 content pillars — topics you can create endlessly about</li>
                <li>Choose formats that match YOUR strengths (writer? → threads. Speaker? → video)</li>
                <li>Set a cadence you can sustain for 6+ months — consistency &gt; volume</li>
                <li>Plan distribution BEFORE creation — content without distribution is a diary</li>
                <li>Map 30 days of specific topics — remove the &apos;what should I post?&apos; decision</li>
                <li>Measure what matters: conversions, not just vanity metrics</li>
              </ol>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>EXAMPLE</h4>
              <p className={styles.exampleLabel}>contentPillars</p>
              <p className={styles.exampleText}>1. Startup planning frameworks &amp; tools. 2. Startup ecosystem insights for founders worldwide. 3. Founder stories &amp; lessons. 4. Growth marketing for early-stage. 5. Bilingual business content.</p>
              <p className={styles.exampleLabel}>contentFormats</p>
              <p className={styles.exampleText}>Primary: Twitter threads (3-5/week). Secondary: YouTube tutorials (1/week). Support: LinkedIn posts (2/week). Long-form: Blog (2/month). Email: Weekly newsletter (Friday).</p>
              <p className={styles.exampleLabel}>publishingCadence</p>
              <p className={styles.exampleText}>Twitter: 1 thread + 3 posts daily. LinkedIn: Tue + Thu. YouTube: Wednesday. Blog: 1st + 15th of month. Newsletter: Friday. Instagram: 3 Reels/week (Mon/Wed/Fri).</p>
              <p className={styles.exampleLabel}>distributionPlan</p>
              <p className={styles.exampleText}>1 YouTube video → 1 blog post (transcript) → 1 Twitter thread → 3 short clips (Reels/Shorts) → 1 LinkedIn post → 1 newsletter section → 1 Instagram carousel. Total: 1 creation = 7 distribution points.</p>
              <p className={styles.exampleLabel}>contentCalendar (First 30 Days)</p>
              <p className={styles.exampleText}>Week 1: &apos;Why 90% of startups fail before Series A&apos; (launch thread + video). Week 2: &apos;Write your value proposition in 10 min&apos; (tutorial + tool demo). Week 3: &apos;I built 47 tools in 4 weeks with AI&apos; (founder story thread). Week 4: &apos;5 investor mistakes founders make&apos; (listicle + video).</p>
              <p className={styles.exampleLabel}>contentMetrics</p>
              <p className={styles.exampleText}>Vanity: Impressions, followers (weekly). Engagement: Reply rate &gt; 2%, save rate &gt; 1%. Conversion: Signups via UTM (target: 50/month from content). Newsletter: Open &gt; 40%, click &gt; 5%. Revenue: Content-attributed MRR ($500+/month by Month 3).</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Create once, distribute 7 times. One YouTube video becomes a blog post, a Twitter thread, 3 short clips, a LinkedIn post, and a newsletter section. Don&apos;t create new content until you&apos;ve exhausted distribution of existing content. Distribution &gt; creation.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>You&apos;re viewing pre-filled data from a sample startup. Set your context on the Command Center and use one question above; AI generates the full Content Strategy.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
