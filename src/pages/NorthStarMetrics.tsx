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
import styles from './NorthStarMetrics.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const DISPLAY_SECTIONS = [
  { id: 'northStarMetric', title: 'North Star Metric', titleAr: 'المقياس الأساسي' },
  { id: 'inputMetrics', title: 'Input Metrics (Level 1)', titleAr: 'المقاييس المدخلة' },
  { id: 'supportingMetrics', title: 'Supporting Metrics (Level 2)', titleAr: 'المقاييس الداعمة' },
  { id: 'guardrailMetrics', title: 'Guardrail Metrics', titleAr: 'مقاييس الحماية' },
  { id: 'measurementSetup', title: 'Measurement Setup', titleAr: 'إعداد القياس' },
  { id: 'metricsTargets', title: '90-Day Targets', titleAr: 'أهداف 90 يوم' },
]

const INITIAL_VALUES: Record<string, string> = {}

export function NorthStarMetrics() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('north-star-metrics', INITIAL_VALUES)

  const hasContent =
    DISPLAY_SECTIONS.some((s) => (values[s.id] ?? '').trim().length > 0) || (values.metricsSummary ?? '').trim().length > 0

  const copySummary = () => {
    const s = (values.metricsSummary ?? '').trim()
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
            <span>North Star &amp; Metrics</span>
          </nav>
          <Link to="/demo/grow" className={styles.backLink} aria-label="Back to Grow">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>⭐</span>
            <div>
              <h1 className={styles.pageTitle}>North Star &amp; Metrics</h1>
              <p className={styles.pageTitleAr}>المقياس الأهم</p>
              <p className={styles.pageDesc}>Define the one metric that captures value delivered, then map input metrics, guardrails, and 90-day targets. One question below; AI generates the full framework.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="north-star-metrics" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                <AiResultCards sections={DISPLAY_SECTIONS} values={values} onClear={clearSaved} />
                <div className={styles.autoOutput}>
                  <div className={styles.autoOutputHeader}>
                    <h3 className={styles.autoOutputTitle}>✦ Auto-generated Output</h3>
                    <p className={styles.autoOutputTitleAr}>Metrics Summary · ملخص المقاييس</p>
                  </div>
                  <div className={styles.summaryBox}>
                    <p className={styles.summaryText}>{(values.metricsSummary ?? '').trim() || '—'}</p>
                    <button type="button" className={styles.copyBtn} onClick={copySummary} disabled={!(values.metricsSummary ?? '').trim()}>
                      Copy
                    </button>
                  </div>
                </div>
                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="north-star-metrics" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>
              </>
            )}
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Your North Star metric is the ONE number that captures core value delivered. Everything else flows from this.</p>
              <p className={styles.guideTextAr}>مقياسك الأساسي هو الرقم الوحيد الذي يجسد القيمة الجوهرية.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Define your North Star</li>
                <li>Map 3-5 input metrics</li>
                <li>Add Level 2 supporting metrics</li>
                <li>Set guardrails</li>
                <li>Choose tools and cadence</li>
                <li>Set 90-day targets</li>
              </ol>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>EXAMPLE</h4>
              <p className={styles.exampleLabel}>northStarMetric</p>
              <p className={styles.exampleText}>Weekly Active Tool Completions — captures real engagement, 4x retention correlation, simple to communicate.</p>
              <p className={styles.exampleLabel}>inputMetrics</p>
              <p className={styles.exampleText}>1. Signups/week (200) 2. Activation rate (40%) 3. Tools/user/week (2.1) 4. W-o-W retention (50%) 5. Free→Paid (6%)</p>
              <p className={styles.exampleLabel}>supportingMetrics / guardrailMetrics / measurementSetup / metricsTargets</p>
              <p className={styles.exampleText}>Under Signups: Traffic, LP CVR, Referrals. Don&apos;t optimize: churn &lt; 5%, NPS &gt; 40. Mixpanel + GA4. North Star: 340→1K, Signups: 200→500/wk.</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>The &apos;3 AM test&apos;: if someone woke you and said your North Star dropped 20%, would you panic? If yes, it&apos;s right. If not, it&apos;s vanity.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>Set your context on the Command Center and describe what value you deliver and what one number would capture it; AI generates the full framework.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
