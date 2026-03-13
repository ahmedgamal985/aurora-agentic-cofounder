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
import styles from './PRPlan.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const DISPLAY_SECTIONS = [
  { id: 'storyAngle', title: 'Story Angle', titleAr: 'زاوية القصة' },
  { id: 'targetMedia', title: 'Target Media (5-10)', titleAr: 'الإعلام المستهدف' },
  { id: 'pressRelease', title: 'Press Release Draft', titleAr: 'مسودة البيان الصحفي' },
  { id: 'mediaPitch', title: 'Cold Pitch Email', titleAr: 'رسالة التواصل البارد' },
  { id: 'pressKit', title: 'Press Kit Contents', titleAr: 'محتويات الحقيبة الإعلامية' },
  { id: 'prTimeline', title: 'PR Timeline', titleAr: 'الجدول الزمني' },
]

const INITIAL_VALUES: Record<string, string> = {}

export function PRPlan() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('pr-plan', INITIAL_VALUES)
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
            <span>PR Plan</span>
          </nav>
          <Link to="/demo/launch" className={styles.backLink} aria-label="Back to Launch">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📰</span>
            <div>
              <h1 className={styles.pageTitle}>PR Plan</h1>
              <p className={styles.pageTitleAr}>خطة الـ PR</p>
              <p className={styles.pageDesc}>Plan your PR strategy to earn media coverage and build credibility. Answer the question below; AI builds story angle, target media, press release draft, cold pitch, press kit, and timeline. Dashboard context is used automatically.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="pr-plan" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                <AiResultCards sections={DISPLAY_SECTIONS} values={values} onClear={clearSaved} />
                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="pr-plan" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>
              </>
            )}
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Your PR Plan earns free media coverage that builds credibility and drives traffic. Unlike ads, press coverage creates trust and lasts forever (Google indexes it).</p>
              <p className={styles.guideTextAr}>خطة العلاقات العامة تكسبك تغطية إعلامية مجانية تبني المصداقية.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Find YOUR story angle — newsworthy, not just promotional</li>
                <li>Research 5-10 specific journalists who cover your space</li>
                <li>Draft a press release with a hook in sentence one</li>
                <li>Cold pitch = 3-4 sentences MAX — journalists skim</li>
                <li>Press kit = everything journalists need in one place</li>
                <li>Start outreach 2-3 weeks before launch — not on launch day</li>
              </ol>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>EXAMPLE</h4>
              <p className={styles.exampleLabel}>storyAngle</p>
              <p className={styles.exampleText}>Founder challenges one-size-fits-all startup tools with the first Agentic AI Co-Founder for founders worldwide. High failure rates before Series A — Aurora provides AI-powered infrastructure that adapts to any market and language.</p>
              <p className={styles.exampleLabel}>targetMedia</p>
              <p className={styles.exampleText}>1. TechCrunch — tips@techcrunch.com 2. Product Hunt 3. VentureBeat 4. The Verge 5. Startup-focused podcasts 6. LinkedIn Top Voices (startups) 7. Entrepreneur 8. Forbes contributors 9. Regional tech press 10. Podcasts: How I Built This, Masters of Scale</p>
              <p className={styles.exampleLabel}>pressRelease</p>
              <p className={styles.exampleText}>HEADLINE: Aurora Agentic Co-Founder Launches First AI Co-Founder Platform for Founders Worldwide. Aurora today launched a 47-tool bilingual platform for founders to go from idea to investor-ready in 30 days. The Agentic AI Co-Founder addresses the infrastructure gap that leaves most early-stage startups without structured guidance.</p>
              <p className={styles.exampleLabel}>mediaPitch</p>
              <p className={styles.exampleText}>Hi [Name], I noticed your coverage of startup tools. I launched Aurora Agentic Co-Founder — the first Agentic AI Co-Founder with 47 guided tools for founders worldwide. 500+ in beta. Happy to do a 15-min walkthrough or share early access.</p>
              <p className={styles.exampleLabel}>pressKit</p>
              <p className={styles.exampleText}>☐ Logo pack (SVG + PNG, light/dark) ☐ 6 high-res screenshots (EN + AR) ☐ Founder headshot + 150-word bio ☐ 1-page fact sheet ☐ Metrics: 500+ beta, 47 tools, 2 languages ☐ Brand colors + typography ☐ 50-word boilerplate</p>
              <p className={styles.exampleLabel}>prTimeline</p>
              <p className={styles.exampleText}>3 weeks: Finalize media list + pitches. 2 weeks: Embargo to top 5. 10 days: Follow up (phone/DM). 1 week: Schedule 3 interviews. Launch day: Public release + social blitz. Week 1-2: Pitch remaining 20 targets. Month 1: 2 guest articles.</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Journalists get 300+ pitches/day. Lead with the STORY, not the product. &apos;Founder builds Agentic AI Co-Founder to cut early-stage failure rate&apos; = interesting. &apos;We launched a SaaS tool&apos; = not. Personalize every pitch — mention their recent article.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>You&apos;re viewing pre-filled data from a sample startup. Set your context on the Command Center and use one question above; AI generates the full PR Plan.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
