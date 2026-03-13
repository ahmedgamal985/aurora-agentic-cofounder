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
import styles from './ChannelStrategy.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const DISPLAY_SECTIONS = [
  { id: 'primaryChannel', title: 'Primary Channel & Why', titleAr: 'القناة الأساسية ولماذا' },
  { id: 'channelPlaybook', title: 'Channel Playbook', titleAr: 'دليل القناة' },
  { id: 'growthTactics', title: 'Growth Tactics', titleAr: 'تكتيكات النمو' },
  { id: 'contentMix', title: 'Content Mix Ratio', titleAr: 'نسبة مزيج المحتوى' },
  { id: 'channelGoals', title: '30/60/90 Day Goals', titleAr: 'أهداف 30/60/90 يوم' },
  { id: 'toolsAndAutomation', title: 'Tools & Automation', titleAr: 'الأدوات والأتمتة' },
]

const INITIAL_VALUES: Record<string, string> = {}

export function ChannelStrategy() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('channel-strategy', INITIAL_VALUES)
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
            <span>Channel Strategy</span>
          </nav>
          <Link to="/demo/launch" className={styles.backLink} aria-label="Back to Launch">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📢</span>
            <div>
              <h1 className={styles.pageTitle}>Channel Strategy</h1>
              <p className={styles.pageTitleAr}>تفاصيل القنوات</p>
              <p className={styles.pageDesc}>Channel Strategy is a deep-dive playbook for your #1 distribution channel. Answer the question below; AI builds primary channel rationale, playbook, growth tactics, content mix, 30/60/90 goals, and tools. Dashboard context is used automatically.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="channel-strategy" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                <AiResultCards sections={DISPLAY_SECTIONS} values={values} onClear={clearSaved} />
                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="channel-strategy" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>
              </>
            )}
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Channel Strategy is a deep-dive playbook for your #1 distribution channel. While Distribution Channels maps ALL your channels, this tool creates the detailed execution plan for the ONE that matters most right now.</p>
              <p className={styles.guideTextAr}>استراتيجية القنوات هي دليل تنفيذي معمق لقناتك الأولى. بينما قنوات التوزيع ترسم كل القنوات، هذه الأداة تنشئ خطة تفصيلية لأهم قناة.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Pick ONE channel — the one where you have unfair advantage</li>
                <li>Build a daily/weekly playbook with specific post types and times</li>
                <li>List 5 growth tactics that leverage the platform&apos;s algorithm</li>
                <li>Set a content mix ratio — never be more than 10% promotional</li>
                <li>Define 30/60/90 day goals with specific metrics</li>
                <li>Choose tools that save time without losing authenticity</li>
              </ol>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>EXAMPLE</h4>
              <p className={styles.exampleLabel}>primaryChannel</p>
              <p className={styles.exampleText}>Twitter/X. Founder has 10K followers in startup niche. Founders worldwide highly active here. Zero cost. Threads can be created in 30 min. High virality.</p>
              <p className={styles.exampleLabel}>channelPlaybook</p>
              <p className={styles.exampleText}>Daily: 1 value tweet (6 AM) + 2 engagement replies (9 AM, 6 PM). Mon/Wed/Fri: Educational thread (7 AM, 8-12 tweets). Tue/Thu: Quick tip or tool demo. Sat: Founder story (personal). Engagement: Reply within 2 hrs. Quote-tweet 2 accounts/day. Avoid: Selling every post, politics, engagement bait, posting without value.</p>
              <p className={styles.exampleLabel}>growthTactics</p>
              <p className={styles.exampleText}>1. Thread → newsletter pipeline (&apos;Get the full toolkit →&apos;). 2. Collab threads with 5 founders. 3. Reply to viral tweets within 30 min. 4. Weekly Twitter Space (Thursday 8 PM). 5. Pin best thread, update monthly.</p>
              <p className={styles.exampleLabel}>contentMix</p>
              <p className={styles.exampleText}>50% Educational — frameworks, tutorials, tool walkthroughs. 20% Engagement — questions, polls, community. 20% Personal — founder journey, building in public. 10% Promotional — product features, offers.</p>
              <p className={styles.exampleLabel}>channelGoals</p>
              <p className={styles.exampleText}>30 days: 500 new followers, 5 threads &gt; 10K impressions, 50 site clicks. 60 days: 2K new followers, 1 viral thread (100K+), 200 clicks/mo. 90 days: 5K total followers, 100 signups/mo from Twitter, weekly collab.</p>
              <p className={styles.exampleLabel}>toolsAndAutomation</p>
              <p className={styles.exampleText}>Scheduling: Typefully (threads) + Buffer (single tweets). Analytics: Twitter Analytics + Shield. Content: Notion database of 50 thread ideas. Monitoring: TweetDeck columns for mentions. Automation: Hypefury auto-DM to new followers.</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>The 70/20/10 rule: 70% value (teach), 20% community (engage), 10% promotional (sell). Channels that feel like billboards die. Channels that feel like conversations grow. Also: post at the SAME time every day — algorithms reward consistency.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>You&apos;re viewing pre-filled data from a sample startup. Set your context on the Command Center and use one question above; AI generates the full Channel Strategy for your #1 channel.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
