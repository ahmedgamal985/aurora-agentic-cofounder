import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import layoutStyles from './CommandCenter.module.css'
import styles from './FinancialToolPlaceholder.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const FINANCIAL_TOOL_NAMES: Record<string, { title: string; titleAr: string; desc: string }> = {
  'runway-calculator': { title: 'Runway Calculator', titleAr: 'حاسبة الـ Runway', desc: 'Calculate how many months your cash will last.' },
  'budget-tracker': { title: 'Budget Tracker', titleAr: 'تتبع المصارية', desc: 'Track budget vs actual spending by category.' },
  'cash-flow': { title: 'Cash Flow', titleAr: 'التدفق النقدي', desc: 'Track monthly cash inflows and outflows.' },
  'cap-table': { title: 'Cap Table', titleAr: 'جدول الحصص', desc: 'Track ownership, shares, and vesting.' },
  'valuation-calculator': { title: 'Valuation Calculator', titleAr: 'تقييم الشركة', desc: 'Estimate your startup valuation using 3 methods.' },
  'fundraising-tracker': { title: 'Fundraising Tracker', titleAr: 'تتبع جولة التمويل', desc: 'Track investor pipeline and commitments.' },
  'pitch-deck-outline': { title: 'Pitch Deck Outline', titleAr: 'هيكل الـ Pitch Deck', desc: 'Structure your 10-slide investor pitch.' },
  'investor-update': { title: 'Investor Update', titleAr: 'تقرير المستثمرين', desc: 'Monthly investor update template.' },
  'investor-pipeline': { title: 'Investor Pipeline', titleAr: 'قائمة المستثمرين', desc: 'Manage your investor outreach pipeline.' },
  'financial-model': { title: 'Financial Model', titleAr: 'النموذج المالي', desc: '3-year financial projections and modeling.' },
  'unit-economics': { title: 'Unit Economics', titleAr: 'حسابات الوحدة', desc: 'Calculate per-unit profitability – LTV, CAC, gross margin, payback period.' },
}

export function FinancialToolPlaceholder() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { toolId } = useParams<{ toolId: string }>()
  const tool = toolId ? FINANCIAL_TOOL_NAMES[toolId] : null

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
              <Link key={s.id} to={s.id === '01' ? '/demo/foundation' : s.id === '02' ? '/demo/plan' : s.id === '03' ? '/demo/launch' : '/demo/grow'} className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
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
            <Link to="/demo/financials" className={styles.breadcrumbLink}>Financials</Link>
            <span className={styles.breadcrumbSep}>/</span>
            <span>{tool?.title ?? toolId}</span>
          </nav>
          <Link to="/demo/financials" className={styles.backLink} aria-label="Back to Financials">←</Link>
        </div>
        <div className={styles.placeholderBlock}>
          <span className={styles.placeholderIcon} aria-hidden>🚧</span>
          <h1 className={styles.placeholderTitle}>{tool?.title ?? 'Financial Tool'}</h1>
          <p className={styles.placeholderTitleAr}>{tool?.titleAr}</p>
          <p className={styles.placeholderDesc}>{tool?.desc}</p>
          <p className={styles.comingSoonText}>This tool is coming soon.</p>
          <p className={styles.comingSoonTextAr}>هذه الأداة قيد الإعداد.</p>
          <Link to="/demo/financials" className={styles.backToFinancialsBtn}>← Back to Financials</Link>
        </div>
      </main>
    </div>
  )
}
