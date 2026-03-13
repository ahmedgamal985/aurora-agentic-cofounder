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
import styles from './OKRs.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const DISPLAY_SECTIONS = [
  { id: 'quarter', title: 'QUARTER', titleAr: 'الربع' },
  { id: 'obj1', title: 'OBJECTIVE 1', titleAr: 'الهدف الأول' },
  { id: 'kr11', title: 'KEY RESULT 1.1', titleAr: 'النتيجة الرئيسية 1.1' },
  { id: 'kr12', title: 'KEY RESULT 1.2', titleAr: 'النتيجة الرئيسية 1.2' },
  { id: 'kr13', title: 'KEY RESULT 1.3', titleAr: 'النتيجة الرئيسية 1.3' },
  { id: 'obj2', title: 'OBJECTIVE 2', titleAr: 'الهدف الثاني' },
  { id: 'kr21', title: 'KEY RESULT 2.1', titleAr: 'النتيجة الرئيسية 2.1' },
  { id: 'kr22', title: 'KEY RESULT 2.2', titleAr: 'النتيجة الرئيسية 2.2' },
  { id: 'kr23', title: 'KEY RESULT 2.3', titleAr: 'النتيجة الرئيسية 2.3' },
  { id: 'obj3', title: 'OBJECTIVE 3', titleAr: 'الهدف الثالث' },
  { id: 'kr31', title: 'KEY RESULT 3.1', titleAr: 'النتيجة الرئيسية 3.1' },
  { id: 'kr32', title: 'KEY RESULT 3.2', titleAr: 'النتيجة الرئيسية 3.2' },
  { id: 'kr33', title: 'KEY RESULT 3.3', titleAr: 'النتيجة الرئيسية 3.3' },
]
const INITIAL_VALUES: Record<string, string> = {}

export function OKRs() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('okrs', INITIAL_VALUES)
  const hasContent = DISPLAY_SECTIONS.some((s) => (values[s.id] ?? '').trim().length > 0)

  return (
    <div className={layoutStyles.layout}>
      <button
        type="button"
        className={layoutStyles.menuToggle}
        onClick={() => setSidebarOpen((o) => !o)}
        aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={sidebarOpen}
      >
        <span className={layoutStyles.menuToggleBar} />
        <span className={layoutStyles.menuToggleBar} />
        <span className={layoutStyles.menuToggleBar} />
      </button>
      <div
        className={layoutStyles.sidebarBackdrop}
        data-open={sidebarOpen}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />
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
              <Link
                key={s.id}
                to={s.id === '01' ? '/demo/foundation' : '/demo'}
                className={s.id === '01' ? layoutStyles.navItemActive : layoutStyles.navItem}
                onClick={() => setSidebarOpen(false)}
              >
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
            <Link to="/demo/foundation" className={styles.breadcrumbLink}>Foundation</Link>
            <span className={styles.breadcrumbSep}>/</span>
            <span>OKRs</span>
          </nav>
          <Link to="/demo/foundation" className={styles.backLink} aria-label="Back to Foundation">
            ←
          </Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>🎯</span>
            <div>
              <h1 className={styles.pageTitle}>OKRs</h1>
              <p className={styles.pageTitleAr}>أهداف OKRs</p>
              <p className={styles.pageDesc}>Answer the question below (specific to this tool). AI builds your full OKRs for the quarter. Dashboard context is used automatically.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="okrs" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                <AiResultCards sections={DISPLAY_SECTIONS} values={values} onClear={clearSaved} />
                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="okrs" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>
              </>
            )}
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>OKRs = Objectives (qualitative) + Key Results (measurable). You answer one question above (main goal this quarter); AI generates the full OKRs. Dashboard context is used automatically.</p>
              <p className={styles.guideTextAr}>OKRs = أهداف + نتائج قابلة للقياس. تجيب على سؤال واحد؛ الـ AI يولد الأهداف. سياق الداشبورد يُستخدم تلقائياً.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO USE</h4>
              <ol className={styles.guideList}>
                <li>Set startup name and one-liner on the Command Center</li>
                <li>Answer the tool question above in one line</li>
                <li>Click Generate with AI — results appear here and stay linked from the dashboard</li>
                <li>Use Regenerate to refine with a new hint</li>
              </ol>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>+ PRO TIP</h4>
              <p>OKRs are outcomes, not tasks. Your one-line goal helps AI set measurable key results.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>+ DEMO MODE</h4>
              <p>Set your context once on the Command Center. Every Foundation tool uses it and asks only one question specific to that tool. All outputs are linked from the dashboard.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
