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
import styles from './GrowthLoops.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const DISPLAY_SECTIONS = [
  { id: 'currentLoops', title: 'Current Growth Loops', titleAr: 'الحلقات الحالية' },
  { id: 'primaryLoop', title: 'Primary Loop Design', titleAr: 'تصميم الحلقة الرئيسية' },
  { id: 'loopMetrics', title: 'Loop Metrics', titleAr: 'مقاييس الحلقة' },
  { id: 'accelerators', title: 'Loop Accelerators', titleAr: 'مسرعات الحلقة' },
  { id: 'newLoopDesign', title: 'New Loop to Build', titleAr: 'حلقة جديدة للبناء' },
  { id: 'loopPriority', title: 'Priority & Timeline', titleAr: 'الأولوية والجدول' },
]

const INITIAL_VALUES: Record<string, string> = {}

export function GrowthLoops() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('growth-loops', INITIAL_VALUES)

  const hasContent =
    DISPLAY_SECTIONS.some((s) => (values[s.id] ?? '').trim().length > 0) || (values.loopsSummary ?? '').trim().length > 0

  const copySummary = () => {
    const s = (values.loopsSummary ?? '').trim()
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
            <span>Growth Loops</span>
          </nav>
          <Link to="/demo/grow" className={styles.backLink} aria-label="Back to Grow">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>🔄</span>
            <div>
              <h1 className={styles.pageTitle}>Growth Loops</h1>
              <p className={styles.pageTitleAr}>حلقات النمو</p>
              <p className={styles.pageDesc}>Design self-reinforcing systems where output feeds the next cycle. One question below; AI generates current loops, primary loop, metrics, accelerators, new loop, and priority.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="growth-loops" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                <AiResultCards sections={DISPLAY_SECTIONS} values={values} onClear={clearSaved} />
                <div className={styles.autoOutput}>
                  <div className={styles.autoOutputHeader}>
                    <h3 className={styles.autoOutputTitle}>✦ Auto-generated Output</h3>
                    <p className={styles.autoOutputTitleAr}>Growth Loops · حلقات النمو</p>
                  </div>
                  <div className={styles.summaryBox}>
                    <p className={styles.summaryText}>{(values.loopsSummary ?? '').trim() || '—'}</p>
                    <button type="button" className={styles.copyBtn} onClick={copySummary} disabled={!(values.loopsSummary ?? '').trim()}>
                      Copy
                    </button>
                  </div>
                </div>
                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="growth-loops" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>
              </>
            )}
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Growth loops are self-reinforcing systems where the output of one cycle becomes the input of the next. Unlike linear funnels, loops compound — each user helps acquire the next. The best companies (Pinterest, HubSpot, Notion) are built on strong loops.</p>
              <p className={styles.guideTextAr}>حلقات النمو هي أنظمة ذاتية التعزيز حيث يصبح مخرج كل دورة مدخل الدورة التالية.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Identify existing loops</li>
                <li>Design primary loop step by step</li>
                <li>Measure each step</li>
                <li>Find accelerators</li>
                <li>Design a new loop</li>
                <li>Prioritize and timeline</li>
              </ol>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>EXAMPLE</h4>
              <p className={styles.exampleLabel}>currentLoops</p>
              <p className={styles.exampleText}>1. Content Loop: Tool guides → SEO → Signups → Usage → Shares. 2. Word-of-mouth: User → Tells friend → Friend signs up. 3. Template sharing: User template → Public → Discovery.</p>
              <p className={styles.exampleLabel}>primaryLoop</p>
              <p className={styles.exampleText}>Content-Led Loop: Create SEO tool guide → User finds via Google → Tries free tool → Gets output → Shares card → Social drives new users → cycle repeats.</p>
              <p className={styles.exampleLabel}>loopMetrics / accelerators / newLoopDesign / loopPriority</p>
              <p className={styles.exampleText}>Articles: 8/month | Traffic: 10K | Signup: 8%. Better meta → +CTR. Viral profile loop: complete 10+ tools → auto profile card → share. P1: Content loop (now), P2: Viral profile (Q2).</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>The best growth loop is one where users can&apos;t help but share. Dropbox&apos;s referral loop worked because people NEEDED more storage. Ask: what does the user GET from sharing, beyond helping you?</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>Set your context on the Command Center and describe your growth loops or channels in one line; AI generates the full plan.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
