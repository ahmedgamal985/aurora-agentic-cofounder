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
import styles from './RetentionStrategy.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const DISPLAY_SECTIONS = [
  { id: 'retentionBaseline', title: 'Retention Baseline', titleAr: 'خط الأساس' },
  { id: 'ahaMoment', title: 'Aha Moment', titleAr: 'لحظة الإدراك' },
  { id: 'engagementLoops', title: 'Engagement Loops', titleAr: 'حلقات التفاعل' },
  { id: 'churnAnalysis', title: 'Churn Analysis', titleAr: 'تحليل الانسحاب' },
  { id: 'reactivation', title: 'Reactivation Campaigns', titleAr: 'حملات إعادة التفعيل' },
  { id: 'retentionTargets', title: '90-Day Retention Targets', titleAr: 'أهداف الاحتفاظ 90 يوم' },
]

const INITIAL_VALUES: Record<string, string> = {}

export function RetentionStrategy() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('retention-strategy', INITIAL_VALUES)

  const hasContent = DISPLAY_SECTIONS.some((s) => (values[s.id] ?? '').trim().length > 0) || (values.retentionSummary ?? '').trim().length > 0

  const copySummary = () => {
    const s = (values.retentionSummary ?? '').trim()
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
            <span>Retention Strategy</span>
          </nav>
          <Link to="/demo/grow" className={styles.backLink} aria-label="Back to Grow">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>🔄</span>
            <div>
              <h1 className={styles.pageTitle}>Retention Strategy</h1>
              <p className={styles.pageTitleAr}>استراتيجية الاحتفاظ بالعملاء</p>
              <p className={styles.pageDesc}>Understand where users drop off, why they leave, and how to bring them back. One question below; AI generates baseline, aha moment, engagement loops, churn analysis, reactivation, and 90-day targets.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="retention-strategy" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                <AiResultCards sections={DISPLAY_SECTIONS} values={values} onClear={clearSaved} />
                <div className={styles.autoOutput}>
                  <div className={styles.autoOutputHeader}>
                    <h3 className={styles.autoOutputTitle}>✦ Auto-generated Output</h3>
                    <p className={styles.autoOutputTitleAr}>Retention Summary · ملخص الاحتفاظ</p>
                  </div>
                  <div className={styles.summaryBox}>
                    <p className={styles.summaryText}>{(values.retentionSummary ?? '').trim() || '—'}</p>
                    <button type="button" className={styles.copyBtn} onClick={copySummary} disabled={!(values.retentionSummary ?? '').trim()}>
                      Copy
                    </button>
                  </div>
                </div>
                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="retention-strategy" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>
              </>
            )}
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Retention is the foundation of growth — no amount of acquisition fixes a leaky bucket. This tool helps you understand where users drop off, why they leave, and how to bring them back.</p>
              <p className={styles.guideTextAr}>الاحتفاظ هو أساس النمو — لا يمكن لأي اكتساب أن يعوض عن دلو مثقوب.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Measure D1/D7/D30 retention baseline</li>
                <li>Identify your aha moment</li>
                <li>Design 3-4 engagement loops</li>
                <li>Analyze top churn reasons with fixes</li>
                <li>Plan reactivation campaigns</li>
                <li>Set 90-day targets</li>
              </ol>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>EXAMPLE</h4>
              <p className={styles.exampleLabel}>retentionBaseline</p>
              <p className={styles.exampleText}>D1: 35% | D7: 18% | D30: 8% | W4: 15%. Biggest drop: D1→D7. Benchmark: SaaS tools avg D30 is 10-15%.</p>
              <p className={styles.exampleLabel}>ahaMoment</p>
              <p className={styles.exampleText}>Users completing 2+ tools in 48h have 4x D30 retention. Aha = seeing strategy take shape. Target: every user hits 2 tools in 48h.</p>
              <p className={styles.exampleLabel}>engagementLoops</p>
              <p className={styles.exampleText}>Weekly progress email. Progress bar: X/47 tools. Tool update reminders. Monthly shareable startup profile card.</p>
              <p className={styles.exampleLabel}>churnAnalysis / reactivation / retentionTargets</p>
              <p className={styles.exampleText}>High-risk signals + intervention. D3/D7/D14/D30 win-back. D1→45%, D7→28%, D30→15%, churn 5%→3.5%.</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Retention is where companies are made or broken. A 5% improvement in retention can increase profits 25-95%. Focus on the aha moment — get users there faster and everything else improves.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>Set your context on the Command Center and describe your product and retention focus in one line; AI generates the full strategy.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
