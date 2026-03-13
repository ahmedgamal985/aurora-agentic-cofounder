import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { getToolCompletionStatus } from '../utils/toolCompletion'
import layoutStyles from './CommandCenter.module.css'
import styles from './Financials.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const FINANCIAL_TOOLS = [
  { id: 'runway-calculator', title: 'Runway Calculator', titleAr: 'حاسبة الـ Runway', desc: 'Calculate how many months your cash will last.', href: '/demo/financials/runway-calculator', icon: 'runway-calculator' },
  { id: 'budget-tracker', title: 'Budget Tracker', titleAr: 'تتبع المصاريف', desc: 'Track budget vs actual spending by category.', href: '/demo/financials/budget-tracker', icon: 'budget-tracker' },
  { id: 'cash-flow', title: 'Cash Flow', titleAr: 'التدفق النقدي', desc: 'Track monthly cash inflows and outflows.', href: '/demo/financials/cash-flow', icon: 'cash-flow' },
  { id: 'cap-table', title: 'Cap Table', titleAr: 'جدول الحصص', desc: 'Track ownership, shares, and vesting.', href: '/demo/financials/cap-table', icon: 'cap-table' },
  { id: 'valuation-calculator', title: 'Valuation Calculator', titleAr: 'تقييم الشركة', desc: 'Estimate your startup valuation using 3 methods.', href: '/demo/financials/valuation-calculator', icon: 'valuation-calculator' },
  { id: 'fundraising-tracker', title: 'Fundraising Tracker', titleAr: 'تتبع جولة التمويل', desc: 'Track investor pipeline and commitments.', href: '/demo/financials/fundraising-tracker', icon: 'fundraising-tracker' },
  { id: 'pitch-deck-outline', title: 'Pitch Deck Outline', titleAr: 'هيكل الـ Pitch Deck', desc: 'Structure your 10-slide investor pitch.', href: '/demo/financials/pitch-deck-outline', icon: 'pitch-deck-outline' },
  { id: 'investor-update', title: 'Investor Update', titleAr: 'تقرير المستثمرين', desc: 'Monthly investor update template.', href: '/demo/financials/investor-update', icon: 'investor-update' },
  { id: 'investor-pipeline', title: 'Investor Pipeline', titleAr: 'قائمة المستثمرين', desc: 'Manage your investor outreach pipeline.', href: '/demo/financials/investor-pipeline', icon: 'investor-pipeline' },
  { id: 'financial-model', title: 'Financial Model', titleAr: 'النموذج المالي', desc: 'Real-time 12-month projections from your assumptions — no spreadsheet needed.', href: '/demo/financials/financial-model', icon: 'financial-model' },
  { id: 'unit-economics', title: 'Unit Economics', titleAr: 'حسابات الوحدة', desc: 'Calculate per-unit profitability – LTV, CAC, gross margin, payback period.', href: '/demo/financials/unit-economics', icon: 'unit-economics' },
]

function getToolId(tool: { id: string; href?: string }): string {
  const segment = tool.href?.split('/').filter(Boolean).pop()
  return segment ?? tool.id
}

export function Financials() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const total = FINANCIAL_TOOLS.length
  const doneCount = FINANCIAL_TOOLS.filter((t) => getToolCompletionStatus(getToolId(t))).length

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
                className={layoutStyles.navItem}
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
            <Link to="/demo/financials" className={layoutStyles.navItemActive} onClick={() => setSidebarOpen(false)}>
              <span className={layoutStyles.navItemNum}>05</span>
              <span>Financials</span>
              <span className={layoutStyles.navItemAr}>{SIDEBAR_SECTIONS[4].titleAr}</span>
            </Link>
          </div>
        </nav>
        <SidebarUserBlock layoutStyles={layoutStyles} />
      </aside>
      <main className={layoutStyles.main}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link to="/demo">Dashboard</Link>
          <span className={styles.breadcrumbSep}>/</span>
          <span>Financials</span>
        </nav>
        <header className={styles.pageHeader}>
          <div>
            <h1 className={styles.pageTitle}>Financials</h1>
            <p className={styles.pageTitleAr}>الأرقام</p>
            <p className={styles.pageSubtitle}>Financial tools to manage and project your startup&apos;s finances.</p>
          </div>
          <div className={styles.progressBadge}>
            <span className={styles.progressCount}>{doneCount}/{total}</span>
            <span className={styles.progressLabel}>done</span>
          </div>
        </header>
        <div className={styles.toolList}>
          {FINANCIAL_TOOLS.map((tool) => {
            const toolId = getToolId(tool)
            const isComplete = getToolCompletionStatus(toolId)
            return (
            <Link key={tool.id} to={tool.href ?? `/demo/financials/tool/${tool.id}`} className={styles.toolCard}>
              <span className={styles.toolIcon} data-icon={tool.icon} aria-hidden />
              <div className={styles.toolContent}>
                <div className={styles.toolTitleRow}>
                  <h3 className={styles.toolTitle}>{tool.title}</h3>
                  {isComplete && <span className={styles.doneLabel}>Done <span className={styles.doneCheck}>✓</span></span>}
                </div>
                <p className={styles.toolTitleAr}>{tool.titleAr}</p>
                <p className={styles.toolDesc}>{tool.desc}</p>
                <div className={styles.toolBar} />
              </div>
              <span className={styles.toolArrow} aria-hidden>→</span>
            </Link>
          )})}
        </div>
      </main>
    </div>
  )
}
