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
import styles from './LaunchEvent.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const DISPLAY_SECTIONS = [
  { id: 'eventType', title: 'Event Type & Format', titleAr: 'نوع الحدث وشكله' },
  { id: 'eventAgenda', title: 'Event Agenda', titleAr: 'جدول الحدث' },
  { id: 'speakers', title: 'Speakers & Participants', titleAr: 'المتحدثون والمشاركون' },
  { id: 'promotionPlan', title: 'Event Promotion Plan', titleAr: 'خطة ترويج الحدث' },
  { id: 'eventGoals', title: 'Event Goals', titleAr: 'أهداف الحدث' },
  { id: 'followUp', title: 'Post-Event Follow-Up', titleAr: 'المتابعة بعد الحدث' },
]

const INITIAL_VALUES: Record<string, string> = {}

export function LaunchEvent() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('launch-event', INITIAL_VALUES)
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
            <span>Launch Event</span>
          </nav>
          <Link to="/demo/launch" className={styles.backLink} aria-label="Back to Launch">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>🎉</span>
            <div>
              <h1 className={styles.pageTitle}>Launch Event</h1>
              <p className={styles.pageTitleAr}>حدث الإطلاق</p>
              <p className={styles.pageDesc}>A Launch Event turns your product launch into a moment people remember. Answer the question below; AI builds event type, agenda, speakers, 3-week promotion plan, goals, and post-event follow-up. Dashboard context is used automatically.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="launch-event" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                <AiResultCards sections={DISPLAY_SECTIONS} values={values} onClear={clearSaved} />
                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="launch-event" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>
              </>
            )}
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>A Launch Event turns your product launch into a moment people remember. Whether it&apos;s a Twitter Space or a full webinar, it creates urgency, builds community, generates content, and gives you a reason to email everyone you know.</p>
              <p className={styles.guideTextAr}>حدث الإطلاق يحول إطلاق منتجك إلى لحظة يتذكرها الناس. سواء كان تويتر سبيس أو ويبينار، يصنع إلحاحاً ويبني مجتمعاً.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Choose a format that matches your audience (Twitter Space for founders, webinar for B2B)</li>
                <li>Plan a tight 45-60 minute agenda — attention drops after 45 min</li>
                <li>Include real users/partners as speakers — not just you</li>
                <li>Start promoting 3 weeks before — 1 week is not enough</li>
                <li>Set specific goals: registrations, attendees, signups</li>
                <li>The REAL value is the recording — optimize for replay, not just live</li>
              </ol>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>EXAMPLE</h4>
              <p className={styles.exampleLabel}>eventType</p>
              <p className={styles.exampleText}>Twitter Space + YouTube Live hybrid. 60 minutes. Audio discussion on Twitter Space with simultaneous product demo on YouTube Live. Zero cost, global reach, fully recorded.</p>
              <p className={styles.exampleLabel}>eventAgenda</p>
              <p className={styles.exampleText}>0:00-0:05 — Welcome + &apos;Why we built it&apos;. 0:05-0:15 — Live demo: Complete the Value Proposition tool in real-time. 0:15-0:25 — Founder panel: 2 beta users share their experience. 0:25-0:40 — Live Q&amp;A with audience. 0:40-0:50 — Roadmap preview: AI advisor, PDF export, team features. 0:50-0:55 — Launch offer: Lifetime $99 (24 hours only). 0:55-1:00 — Closing + link to sign up.</p>
              <p className={styles.exampleLabel}>speakers</p>
              <p className={styles.exampleText}>Host: Ahmed Gamal (Founder) — demo + keynote. Panelist 1: Beta user (seed-stage fintech). Panelist 2: Beta user (idea-stage edtech). Guest: Accelerator partner (ecosystem credibility). Moderator: Community manager for Q&amp;A.</p>
              <p className={styles.exampleLabel}>promotionPlan</p>
              <p className={styles.exampleText}>3 weeks: Announce + event page (Luma). 2 weeks: Email 500 waiting list + DM 50 founders. 1 week: Daily countdown tweets + partner shares. 3 days: Reminder email. 1 day: &apos;Tomorrow!&apos; tweet with speaker lineup. Day of: Live tweet thread during event. Target: 300 registrations → 120 attendees (40%).</p>
              <p className={styles.exampleLabel}>eventGoals</p>
              <p className={styles.exampleText}>Registrations: 300. Live attendees: 120. Signups during event: 50 (launch offer). 7-day recording views: 500. Social mentions: 100+ tweets. Media: 1 article (tech publication).</p>
              <p className={styles.exampleLabel}>followUp</p>
              <p className={styles.exampleText}>1 hour after: YouTube recording live + tweet. Day 1: Email all registrants — recording + launch offer. Day 2: 3 highlight clips on Twitter/IG/LinkedIn. Day 3: Blog recap with stats + quotes. Day 7: &apos;Final hours&apos; email for launch pricing. Ongoing: Recording as evergreen lead magnet.</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Virtual events have 40-50% show-up rates. Need 100 attendees? Get 250 registrations. The real value isn&apos;t the live event — it&apos;s the recording you&apos;ll distribute for months. Optimize for the recording: good audio, clear screen share, memorable quotes. That recording becomes your best sales asset.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>You&apos;re viewing pre-filled data from a sample startup. Set your context on the Command Center and use one question above; AI generates the full Launch Event plan.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
