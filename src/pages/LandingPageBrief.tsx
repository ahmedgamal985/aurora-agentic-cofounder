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
import styles from './LandingPageBrief.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const DISPLAY_SECTIONS = [
  { id: 'heroSection', title: 'Hero Section', titleAr: 'القسم الرئيسي' },
  { id: 'problemSection', title: 'Problem Section', titleAr: 'قسم المشكلة' },
  { id: 'solutionSection', title: 'Solution Section', titleAr: 'قسم الحل' },
  { id: 'socialProof', title: 'Social Proof', titleAr: 'الإثبات الاجتماعي' },
  { id: 'pricingSection', title: 'Pricing Section', titleAr: 'قسم التسعير' },
  { id: 'conversionStrategy', title: 'Conversion Strategy', titleAr: 'استراتيجية التحويل' },
]

const INITIAL_VALUES: Record<string, string> = {}

export function LandingPageBrief() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('landing-brief', INITIAL_VALUES)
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
            <span>Landing Page Brief</span>
          </nav>
          <Link to="/demo/launch" className={styles.backLink} aria-label="Back to Launch">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📄</span>
            <div>
              <h1 className={styles.pageTitle}>Landing Page Brief</h1>
              <p className={styles.pageTitleAr}>بريف الـ Landing Page</p>
              <p className={styles.pageDesc}>Brief your landing page with sections, copy, and conversion strategy. Answer the question below; AI builds hero, problem, solution, social proof, pricing, and conversion strategy. Then open your live preview.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="landing-brief" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                <AiResultCards sections={DISPLAY_SECTIONS} values={values} onClear={clearSaved} />
                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="landing-brief" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>
                <div className={styles.previewBlock}>
                  <Link to="/demo/launch/landing-brief/preview" className={styles.previewBtn} target="_blank" rel="noopener noreferrer">
                    View Landing Page →
                  </Link>
                  <p className={styles.previewHint}>Opens your landing page built from this brief and your dashboard context.</p>
                </div>
              </>
            )}
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Your Landing Page Brief is the blueprint for your most important page. Structure + copy + visuals + conversion strategy. A great page converts 5-10% of visitors.</p>
              <p className={styles.guideTextAr}>ملخص صفحة الهبوط هو مخطط أهم صفحة في موقعك.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Hero headline has 5 seconds — test with strangers</li>
                <li>Problem section creates urgency and empathy</li>
                <li>Solution section shows, not tells (screenshots &gt; words)</li>
                <li>Social proof removes doubt — real names, real numbers</li>
                <li>3 pricing tiers — middle sells best (anchoring)</li>
                <li>CTA appears 3+ times: top, middle, bottom</li>
              </ol>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>EXAMPLE</h4>
              <p className={styles.exampleLabel}>heroSection</p>
              <p className={styles.exampleText}>Headline: From Idea to Investor-Ready in 30 Days. Subheadline: 47 guided tools for founders worldwide. Arabic + English. From $49/yr. CTA: Start Free → Secondary: Watch Demo (2 min)</p>
              <p className={styles.exampleLabel}>problemSection</p>
              <p className={styles.exampleText}>90% of early-stage startups fail. No structured tools. Consultants $5-10K. Generic templates don&apos;t fit. Months wasted. Investors reject unstructured pitches.</p>
              <p className={styles.exampleLabel}>solutionSection</p>
              <p className={styles.exampleText}>47 Tools. 6 Sections. 1 Platform. Live demo + screenshots: Dashboard → Tool → Output. Features: Guided Fields | Bilingual | Auto-Outputs</p>
              <p className={styles.exampleLabel}>socialProof</p>
              <p className={styles.exampleText}>500+ founders · 47 tools · 2 languages · 4.8★. Testimonials with headshots. Logos: accelerators &amp; programs. Product Hunt Top 5 badge</p>
              <p className={styles.exampleLabel}>pricingSection</p>
              <p className={styles.exampleText}>Free — 10 tools, $0. Solo — All 47 + AI, $49/yr ★. Lifetime — Everything forever, $99 (was $199). Anchor: $4/month — less than one coffee</p>
              <p className={styles.exampleLabel}>conversionStrategy</p>
              <p className={styles.exampleText}>Start Free × 3 (hero, mid, footer). Watch Demo in hero. Lifetime counter: 68 remaining. Exit-intent popup. 14-day money-back badge near CTAs</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Show hero to someone for 5 seconds, then ask what the product does. Can&apos;t answer? Rewrite. Put your best testimonial ABOVE the fold — social proof near the hero doubles conversion.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>Set your context on the Command Center and generate the brief. Then use &quot;View Landing Page&quot; to see a live page built from your data.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
