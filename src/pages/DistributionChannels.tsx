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
import styles from './DistributionChannels.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const DISPLAY_SECTIONS = [
  { id: 'directChannels', title: 'Direct / Owned Channels', titleAr: 'القنوات المباشرة / المملوكة' },
  { id: 'platformChannels', title: 'Platform / Marketplace Channels', titleAr: 'قنوات المنصات / الأسواق' },
  { id: 'partnerChannels', title: 'Partner / Referral Channels', titleAr: 'قنوات الشراكة / الإحالة' },
  { id: 'channelPriority', title: 'Top 3 Channels (Ranked)', titleAr: 'أهم 3 قنوات (مرتبة)' },
  { id: 'channelExperiments', title: 'Channel Experiments (60 Days)', titleAr: 'تجارب القنوات (60 يوم)' },
  { id: 'channelBudget', title: 'Channel Budget (Time + Money)', titleAr: 'ميزانية القنوات (وقت + مال)' },
]

const INITIAL_VALUES: Record<string, string> = {}

export function DistributionChannels() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('distribution-channels', INITIAL_VALUES)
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
            <span>Distribution Channels</span>
          </nav>
          <Link to="/demo/launch" className={styles.backLink} aria-label="Back to Launch">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📡</span>
            <div>
              <h1 className={styles.pageTitle}>Distribution Channels</h1>
              <p className={styles.pageTitleAr}>قنوات التوزيع</p>
              <p className={styles.pageDesc}>Distribution Channels map every path your product takes to reach customers. Answer the question below; AI builds owned, platform, partner channels, top 3 ranked, 60-day experiments, and channel budget. Dashboard context is used automatically.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="distribution-channels" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                <AiResultCards sections={DISPLAY_SECTIONS} values={values} onClear={clearSaved} />
                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="distribution-channels" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>
              </>
            )}
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Distribution Channels map every path your product takes to reach customers. It covers owned (your website, email), earned (press, referrals), and paid (ads, sponsorships) channels. The best product with bad distribution loses to a mediocre product with great distribution.</p>
              <p className={styles.guideTextAr}>قنوات التوزيع ترسم كل مسار يصل منتجك من خلاله للعملاء. تغطي القنوات المملوكة والمكتسبة والمدفوعة.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Map all owned channels — these are your foundation</li>
                <li>Identify platform/marketplace opportunities for passive discovery</li>
                <li>Build partner channels — leverage others&apos; audiences</li>
                <li>Rank top 3 channels by expected impact and effort</li>
                <li>Plan 60-day experiments — test each channel before committing</li>
                <li>Allocate time and money budget per channel</li>
              </ol>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>EXAMPLE</h4>
              <p className={styles.exampleLabel}>directChannels</p>
              <p className={styles.exampleText}>Website: AuroraAgenticCoFounder (primary). Email: 500 subscribers (ConvertKit). Twitter: company handle (2K followers). LinkedIn: Company page + founder profile (5K). YouTube: channel (new). WhatsApp: Founder group (200 members).</p>
              <p className={styles.exampleLabel}>platformChannels</p>
              <p className={styles.exampleText}>Product Hunt — launch listing. AppSumo — lifetime deal. G2 + Capterra — SaaS reviews. AlternativeTo — alternative to LivePlan. BetaList + StartupStash — startup directories.</p>
              <p className={styles.exampleLabel}>partnerChannels</p>
              <p className={styles.exampleText}>Accelerators: Flat6Labs, KAUST, 500 Global (cohort toolkit). Influencers: 5 tech YouTubers (10K+ each). Affiliates: 20% recurring commission. Integrations: Supabase/Vercel partner directories.</p>
              <p className={styles.exampleLabel}>channelPriority</p>
              <p className={styles.exampleText}>#1 Twitter/X — Highest reach, $0, founder active here. #2 Product Hunt — Massive one-time launch traffic. #3 Accelerator partnerships — high-quality B2B users.</p>
              <p className={styles.exampleLabel}>channelExperiments</p>
              <p className={styles.exampleText}>Week 1-2: Product Hunt launch. Week 3-4: 4 Twitter threads (track site clicks). Week 5-6: Pitch 3 accelerators. Week 7-8: AppSumo listing test.</p>
              <p className={styles.exampleLabel}>channelBudget</p>
              <p className={styles.exampleText}>Twitter: 5 hrs/week, $0. Product Hunt: 20 hrs one-time, $0. Paid ads: 2 hrs/week, $500/mo (from Month 2). Accelerator outreach: 3 hrs/week, $0. Content: 8 hrs/week, $0. Total: ~18 hrs/week + $500/mo.</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Most startups spread across 10 channels and win at zero. Pick ONE channel, dominate it, then expand. Ask: &apos;Where do my ideal users already spend time online?&apos; — that&apos;s your primary channel. Everything else is secondary until the primary is working.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>You&apos;re viewing pre-filled data from a sample startup. Set your context on the Command Center and use one question above; AI generates the full Distribution Channels plan.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
