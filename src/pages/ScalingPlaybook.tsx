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
import styles from './ScalingPlaybook.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const DISPLAY_SECTIONS = [
  { id: 'scalingCriteria', title: 'Scaling Criteria', titleAr: 'معايير التوسع' },
  { id: 'channelPlan', title: 'Channel-by-Channel Plan', titleAr: 'خطة قناة بقناة' },
  { id: 'automation', title: 'Automation', titleAr: 'الأتمتة' },
  { id: 'teamScaling', title: 'Team Scaling', titleAr: 'توسيع الفريق' },
  { id: 'risksMitigation', title: 'Risks & Mitigation', titleAr: 'المخاطر' },
  { id: 'scalingRoadmap', title: '12-Month Roadmap', titleAr: 'خريطة 12 شهر' },
]

const INITIAL_VALUES: Record<string, string> = {}

export function ScalingPlaybook() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('scaling-playbook', INITIAL_VALUES)

  const hasContent =
    DISPLAY_SECTIONS.some((s) => (values[s.id] ?? '').trim().length > 0) || (values.scalingSummary ?? '').trim().length > 0

  const copySummary = () => {
    const s = (values.scalingSummary ?? '').trim()
    if (s) navigator.clipboard.writeText(s)
  }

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
              <Link key={s.id} to={s.id === '01' ? '/demo/foundation' : s.id === '02' ? '/demo/plan' : s.id === '03' ? '/demo/launch' : '/demo/grow'} className={s.id === '04' ? layoutStyles.navItemActive : layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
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
            <Link to="/demo/grow" className={styles.breadcrumbLink}>Grow</Link>
            <span className={styles.breadcrumbSep}>/</span>
            <span>Scaling Playbook</span>
          </nav>
          <Link to="/demo/grow" className={styles.backLink} aria-label="Back to Grow">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📈</span>
            <div>
              <h1 className={styles.pageTitle}>Scaling Playbook</h1>
              <p className={styles.pageTitleAr}>دليل التوسع</p>
              <p className={styles.pageDesc}>Scale methodically: criteria, channel-by-channel plan, automation, team scaling, risks, and 12-month roadmap. One input below; AI generates the full playbook.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="scaling-playbook" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                <AiResultCards sections={DISPLAY_SECTIONS} values={values} onClear={clearSaved} />
                <div className={styles.autoOutput}>
                  <div className={styles.autoOutputHeader}>
                    <h3 className={styles.autoOutputTitle}>✦ Auto-generated Output</h3>
                    <p className={styles.autoOutputTitleAr}>Scaling Summary · ملخص التوسع</p>
                  </div>
                  <div className={styles.summaryBox}>
                    <p className={styles.summaryText}>{(values.scalingSummary ?? '').trim() || '—'}</p>
                    <button type="button" className={styles.copyBtn} onClick={copySummary} disabled={!(values.scalingSummary ?? '').trim()}>
                      Copy
                    </button>
                  </div>
                </div>
                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="scaling-playbook" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>
              </>
            )}
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Most startups fail at scaling by going too early or too broad. This tool helps you scale methodically: one channel at a time, only when ready.</p>
              <p className={styles.guideTextAr}>معظم الشركات تفشل لأنها توسع مبكراً. هذه الأداة تساعدك على التوسع المنهجي.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Define scaling criteria</li>
                <li>Map each channel&apos;s stage and trigger</li>
                <li>Plan automation</li>
                <li>Map team hires to growth phases</li>
                <li>Anticipate risks</li>
                <li>Create quarterly roadmap</li>
              </ol>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>EXAMPLE</h4>
              <p className={styles.exampleLabel}>scalingCriteria / channelScaling / automationPlan / teamScaling / scalingRisks / scalingTimeline</p>
              <p className={styles.exampleText}>LTV &gt; 3× CAC, 100+ conversions. Twitter: Working → hire → 5x. Content→Buffer, Onboarding→Userpilot. Q1: Optimize organic; Q2: 5x + hire; Q3: Paid; Q4: Scale paid 3x.</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>PROVE → AUTOMATE → SCALE. Skip a step and you burn cash. Prove it works small, automate the process, then pour fuel on it.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>Describe channels and what must be true before scaling; AI generates criteria, channel plan, automation, team scaling, risks, and 12-month roadmap.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
