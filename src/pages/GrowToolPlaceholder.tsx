import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import layoutStyles from './CommandCenter.module.css'
import styles from './GrowToolPlaceholder.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const GROW_TOOL_NAMES: Record<string, { title: string; titleAr: string; desc: string }> = {
  'growth-experiments': { title: 'Growth Experiments', titleAr: 'تجارب النمو', desc: 'Design and track growth experiments.' },
  'kpi-dashboard': { title: 'KPI Dashboard', titleAr: 'لوحة الـ KPIs', desc: 'Track your key performance indicators.' },
  'ab-testing': { title: 'A/B Testing', titleAr: 'اختبارات A/B', desc: 'Plan and track A/B tests systematically.' },
  'retention-strategy': { title: 'Retention Strategy', titleAr: 'استراتيجية الاحتفاظ بالعملاء', desc: 'Reduce churn and increase customer lifetime.' },
  'growth-loops': { title: 'Growth Loops', titleAr: 'حلقات النمو', desc: 'Design self-reinforcing growth loops.' },
  'north-star-metrics': { title: 'North Star Metrics', titleAr: 'المقياس الأهم', desc: 'Define the one metric that matters most.' },
  'referral-engine': { title: 'Referral Engine', titleAr: 'نظام الإحالات', desc: 'Build a systematic referral program.' },
  'customer-feedback': { title: 'Customer Feedback', titleAr: 'ردود العميل', desc: 'Collect and act on customer feedback.' },
  'growth-scorecard': { title: 'Growth Scorecard', titleAr: 'التقييم النمو الأسبوعي', desc: 'Weekly growth health check dashboard.' },
  'scaling-playbook': { title: 'Scaling Playbook', titleAr: 'دليل التوسع', desc: 'Plan how to scale each growth channel.' },
}

export function GrowToolPlaceholder() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { toolId } = useParams<{ toolId: string }>()
  const tool = toolId ? GROW_TOOL_NAMES[toolId] : null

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
            <span>{tool?.title ?? toolId}</span>
          </nav>
          <Link to="/demo/grow" className={styles.backLink} aria-label="Back to Grow">←</Link>
        </div>
        <div className={styles.placeholderBlock}>
          <span className={styles.placeholderIcon} aria-hidden>🚧</span>
          <h1 className={styles.placeholderTitle}>{tool?.title ?? 'Grow Tool'}</h1>
          <p className={styles.placeholderTitleAr}>{tool?.titleAr}</p>
          <p className={styles.placeholderDesc}>{tool?.desc}</p>
          <p className={styles.comingSoonText}>This tool is coming soon.</p>
          <p className={styles.comingSoonTextAr}>هذه الأداة قيد الإعداد.</p>
          <Link to="/demo/grow" className={styles.backToGrowBtn}>← Back to Grow</Link>
        </div>
      </main>
    </div>
  )
}
