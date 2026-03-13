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
import styles from './LaunchChecklist.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const DISPLAY_SECTIONS = [
  { id: 'productReadiness', title: 'Product Readiness', titleAr: 'جاهزية المنتج' },
  { id: 'marketingReadiness', title: 'Marketing Readiness', titleAr: 'جاهزية التسويق' },
  { id: 'technicalReadiness', title: 'Technical Readiness', titleAr: 'الجاهزية التقنية' },
  { id: 'legalReadiness', title: 'Legal & Compliance', titleAr: 'القانونية والامتثال' },
  { id: 'supportReadiness', title: 'Support & Operations', titleAr: 'الدعم والعمليات' },
  { id: 'launchDayPlan', title: 'Launch Day Schedule', titleAr: 'جدول يوم الإطلاق' },
]

const INITIAL_VALUES: Record<string, string> = {}

export function LaunchChecklist() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('launch-checklist', INITIAL_VALUES)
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
            <span>Launch Checklist</span>
          </nav>
          <Link to="/demo/launch" className={styles.backLink} aria-label="Back to Launch">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>✓</span>
            <div>
              <h1 className={styles.pageTitle}>Launch Checklist</h1>
              <p className={styles.pageTitleAr}>شيك لست الإطلاق</p>
              <p className={styles.pageDesc}>Answer the question below. AI builds your full launch checklist: product, marketing, technical, legal, support readiness, and hour-by-hour launch day schedule. Dashboard context is used automatically.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="launch-checklist" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                <AiResultCards sections={DISPLAY_SECTIONS} values={values} onClear={clearSaved} />
                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="launch-checklist" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>
              </>
            )}
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Your Launch Checklist ensures nothing falls through the cracks — product, marketing, technical, legal, and support. Pre-flight check for startups.</p>
              <p className={styles.guideTextAr}>قائمة تحقق الإطلاق تضمن ألا يسقط شيء. تغطي المنتج والتسويق والتقنية والقانون والدعم.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Start with product — nothing else matters if the core doesn&apos;t work</li>
                <li>Marketing assets should be ready 1 week before launch</li>
                <li>Technical infrastructure must be tested under load</li>
                <li>Legal items are easy to forget — do them early</li>
                <li>Support readiness prevents Day 1 chaos</li>
                <li>Plan launch day hour-by-hour — don&apos;t wing it</li>
              </ol>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>EXAMPLE</h4>
              <p className={styles.exampleLabel}>productReadiness</p>
              <p className={styles.exampleText}>☐ All 47 tools functional across Arabic/English ☐ Zero P0/P1 bugs ☐ Page load &lt; 2.5s on 4G ☐ Mobile responsive iOS + Android ☐ Arabic RTL pixel-perfect ☐ Onboarding tested with 10 users ☐ Stripe checkout tested</p>
              <p className={styles.exampleLabel}>marketingReadiness</p>
              <p className={styles.exampleText}>☐ Landing page live at AuroraAgenticCoFounder ☐ 8 product screenshots ☐ 3-min demo video on YouTube ☐ Product Hunt page drafted ☐ 7-day content calendar scheduled ☐ 3-email welcome sequence live ☐ Press kit ready</p>
              <p className={styles.exampleLabel}>technicalReadiness</p>
              <p className={styles.exampleText}>☐ Vercel production green ☐ SSL active ☐ Supabase daily backups ☐ Sentry error monitoring ☐ Plausible analytics ☐ Custom domain propagated ☐ Rate limiting configured</p>
              <p className={styles.exampleLabel}>legalReadiness</p>
              <p className={styles.exampleText}>☐ Terms of Service at /terms ☐ Privacy Policy at /privacy ☐ Cookie consent banner ☐ 14-day refund policy ☐ Saudi CR filed</p>
              <p className={styles.exampleLabel}>supportReadiness</p>
              <p className={styles.exampleText}>☐ support@AuroraAgenticCoFounder active ☐ FAQ with 15 questions ☐ In-app bug report button ☐ Feedback widget ☐ Onboarding tooltips ☐ Response SLA: &lt; 12h</p>
              <p className={styles.exampleLabel}>launchDayPlan</p>
              <p className={styles.exampleText}>12:01 AM — Product Hunt live. 6:00 AM — Twitter thread (15 tweets). 7:00 AM — LinkedIn + WhatsApp groups. 9:00 AM — Monitor PH comments. 12:00 PM — Email waiting list. 6:00 PM — Tweet metrics. 10:00 PM — Day 1 recap.</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Most forgotten items: error monitoring (Sentry), database backups (test a restore), and a support email. Test your ENTIRE signup → first-tool flow with someone who&apos;s never seen the product.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>You&apos;re viewing pre-filled data from a sample startup. Set your context on the Command Center and use one question above; AI generates the full Launch Checklist.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
