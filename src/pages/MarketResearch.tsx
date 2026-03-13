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
import styles from './MarketResearch.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const DISPLAY_SECTIONS = [
  { id: 'tam', title: 'TAM (Total Addressable Market)', titleAr: 'السوق الكلي المتاح' },
  { id: 'sam', title: 'SAM (Serviceable Addressable Market)', titleAr: 'السوق القابل للخدمة' },
  { id: 'som', title: 'SOM (Serviceable Obtainable Market)', titleAr: 'السوق القابل للحصول عليه' },
  { id: 'growth', title: 'Market Growth Rate', titleAr: 'معدل نمو السوق' },
  { id: 'trends', title: 'Key Market Trends', titleAr: 'اتجاهات السوق الرئيسية' },
  { id: 'sources', title: 'Data Sources', titleAr: 'مصادر البيانات' },
]

const INITIAL_VALUES: Record<string, string> = {}

export function MarketResearch() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('market-research', INITIAL_VALUES)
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
                to={s.id === '01' ? '/demo/foundation' : s.id === '02' ? '/demo/plan' : s.id === '03' ? '/demo/launch' : '/demo/grow'}
                className={s.id === '02' ? layoutStyles.navItemActive : layoutStyles.navItem}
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
            <Link to="/demo/plan" className={styles.breadcrumbLink}>Plan</Link>
            <span className={styles.breadcrumbSep}>/</span>
            <span>Market Research</span>
          </nav>
          <Link to="/demo/plan" className={styles.backLink} aria-label="Back to Plan">
            ←
          </Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📊</span>
            <div>
              <h1 className={styles.pageTitle}>Market Research</h1>
              <p className={styles.pageTitleAr}>دراسة السوق</p>
              <p className={styles.pageDesc}>Answer the question below. AI builds your full market research (TAM/SAM/SOM, trends, sources). Dashboard context is used automatically.</p>
            </div>
            {hasContent && (
              <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>
            )}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock
                toolId="market-research"
                value={toolInput}
                onChange={setToolInput}
                onGenerate={handleGenerate}
                loading={aiLoading}
              />
            ) : (
              <>
                <AiResultCards sections={DISPLAY_SECTIONS} values={values} onClear={clearSaved} />
                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock
                    toolId="market-research"
                    value={toolInput}
                    onChange={setToolInput}
                    onGenerate={handleGenerate}
                    loading={aiLoading}
                    generateLabel="Regenerate with AI"
                  />
                </div>
              </>
            )}
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>
                Market Research validates the size and attractiveness of your opportunity. You give one line about your market; AI generates TAM, SAM, SOM, growth rate, trends, and sources. Dashboard context is used automatically.
              </p>
              <p className={styles.guideTextAr}>دراسة السوق تحقق من حجم الفرصة وجاذبيتها. تعطي سطراً عن السوق؛ الـ AI يولد TAM و SAM و SOM والاتجاهات والمصادر.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO USE</h4>
              <ol className={styles.guideList}>
                <li>Set startup name and one-liner on the Command Center</li>
                <li>Answer the tool question above in one line</li>
                <li>Click Generate with AI — full market research appears here</li>
                <li>Use Regenerate to refine with a new hint</li>
              </ol>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>+ PRO TIP</h4>
              <p>Investors value bottom-up SOM: target users × conversion % × price. Your one-line hint helps the AI align numbers with your segment.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>+ DEMO MODE</h4>
              <p>Context from the Command Center is used for all Plan tools. One question per tool; AI fills the rest.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
