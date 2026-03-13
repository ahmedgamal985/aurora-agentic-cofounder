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
import styles from './LaunchPlan.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const DISPLAY_SECTIONS = [
  { id: 'launchDate', title: 'Target Launch Date', titleAr: 'تاريخ الإطلاق المستهدف' },
  { id: 'launchType', title: 'Launch Type & Strategy', titleAr: 'نوع الإطلاق والاستراتيجية' },
  { id: 'prelaunchChecklist', title: 'Pre-Launch Checklist', titleAr: 'قائمة ما قبل الإطلاق' },
  { id: 'launchChannels', title: 'Launch Channels (Day 1-7)', titleAr: 'قنوات الإطلاق (اليوم 1-7)' },
  { id: 'successMetrics', title: 'Launch Success Metrics', titleAr: 'مقاييس نجاح الإطلاق' },
  { id: 'contingencyPlan', title: 'Contingency Plan', titleAr: 'خطة الطوارئ' },
]

const INITIAL_VALUES: Record<string, string> = {}

export function LaunchPlan() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('launch-plan', INITIAL_VALUES)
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
            <span>Launch Plan</span>
          </nav>
          <Link to="/demo/launch" className={styles.backLink} aria-label="Back to Launch">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>🚀</span>
            <div>
              <h1 className={styles.pageTitle}>Launch Plan</h1>
              <p className={styles.pageTitleAr}>خطة الإطلاق</p>
              <p className={styles.pageDesc}>Answer the question below. AI builds your full launch plan: target date, type & strategy, pre-launch checklist, Day 1–7 channels, success metrics, and contingency plan. Dashboard context is used automatically.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="launch-plan" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                <AiResultCards sections={DISPLAY_SECTIONS} values={values} onClear={clearSaved} />
                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="launch-plan" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>
              </>
            )}
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Your Launch Plan is the operational playbook for getting your product into the world. It covers timing, channels, pre-launch preparation, and what success looks like. A great launch creates momentum — a bad launch wastes months of building.</p>
              <p className={styles.guideTextAr}>خطة الإطلاق هي الدليل التشغيلي لإدخال منتجك إلى العالم. تغطي التوقيت والقنوات والتحضيرات ومعايير النجاح.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Pick a launch date and work backwards — what needs to happen each week</li>
                <li>Choose a phased approach: beta → soft launch → public launch</li>
                <li>Create a pre-launch checklist — nothing launches without these done</li>
                <li>Map each day to specific channels and actions</li>
                <li>Define success metrics BEFORE launch — not after</li>
                <li>Plan for failure — every great launch has a contingency plan</li>
              </ol>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>EXAMPLE</h4>
              <p className={styles.exampleLabel}>launchDate</p>
              <p className={styles.exampleText}>March 15, 2026. Strategic timing: Q2 accelerator applications opening, Product Hunt traffic highest Tue–Thu, strong digital engagement period.</p>
              <p className={styles.exampleLabel}>launchType</p>
              <p className={styles.exampleText}>Phased: Week 1 — Private beta (50 founders). Week 2 — Product Hunt + Twitter launch. Week 3 — Accelerator partner announcements (Flat6Labs, KAUST). Week 4 — Paid acquisition (Meta + Google).</p>
              <p className={styles.exampleLabel}>prelaunchChecklist</p>
              <p className={styles.exampleText}>1. All 47 tools functional across Arabic/English 2. Stripe billing tested with real cards 3. Landing page live with pricing + testimonials 4. 50 beta testers confirmed and onboarded 5. Product Hunt assets ready (logo, screenshots, tagline) 6. 7-day social content calendar scheduled 7. Welcome + onboarding email sequence live</p>
              <p className={styles.exampleLabel}>launchChannels</p>
              <p className={styles.exampleText}>Day 1: Product Hunt (12:01 AM PST) + Twitter thread (15 tweets). Day 1: LinkedIn post + 5 WhatsApp founder groups. Day 2: YouTube 3-min launch walkthrough. Day 3: Email blast to 500 waiting list. Day 5: Hacker News Show HN + Reddit r/startups. Day 7: Instagram Reels recap + metrics transparency post.</p>
              <p className={styles.exampleLabel}>successMetrics</p>
              <p className={styles.exampleText}>Week 1: 500 signups, 50 paid ($2,450 MRR), Product Hunt top 5. Week 2: 1,000 total signups, NPS &gt; 40 from first 100 users. Month 1: $2,500+ MRR, 3 accelerator partnerships, 10 video testimonials.</p>
              <p className={styles.exampleLabel}>contingencyPlan</p>
              <p className={styles.exampleText}>Server overload → Supabase Pro pre-scaled, Vercel auto-scaling. Low PH traction → Activate 20-person support network, cross-post 10 communities. Payment bugs → Free access 48h while fixing. Negative feedback → 1-hour response SLA, daily bug-fix deploys.</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>The best launches aren&apos;t one day — they&apos;re a 4-week campaign. Budget 80% of energy for post-launch follow-up, not launch day. Launch Tuesday or Wednesday for Product Hunt — never weekends.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>You&apos;re viewing pre-filled data from a sample SaaS startup. Set your context on the Command Center and use one question above; AI generates the full Launch Plan.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
