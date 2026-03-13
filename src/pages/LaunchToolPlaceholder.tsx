import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import layoutStyles from './CommandCenter.module.css'
import styles from './LaunchToolPlaceholder.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const LAUNCH_TOOL_NAMES: Record<string, { title: string; titleAr: string; desc: string }> = {
  'launch-plan': { title: 'Launch Plan', titleAr: 'خطة الإطلاق', desc: 'Create a comprehensive launch strategy.' },
  'mvp-scope': { title: 'MVP Scope', titleAr: 'نطاق MVP', desc: 'Define exactly what to build for v1.' },
  'launch-checklist': { title: 'Launch Checklist', titleAr: 'شيك لست الإطلاق', desc: 'Pre-launch checklist to ensure nothing is missed.' },
  'marketing-materials': { title: 'Marketing Materials', titleAr: 'المواد التسويقية', desc: 'Prepare all marketing assets for launch.' },
  'pr-plan': { title: 'PR Plan', titleAr: 'خطة الـ PR', desc: 'Plan your public relations and media outreach.' },
  'brand-identity': { title: 'Brand Identity', titleAr: 'هوية البراند', desc: 'Define your brand look, feel, and voice.' },
  'landing-brief': { title: 'Landing Page Brief', titleAr: 'بريف الـ Landing Page', desc: 'Plan your landing page content and structure.' },
  'customer-acquisition': { title: 'Customer Acquisition', titleAr: 'اكتساب أول عملاء', desc: 'Plan your first 100 customers strategy.' },
  'pricing-strategy': { title: 'Pricing Strategy', titleAr: 'خطة التسعير', desc: 'Design your pricing model and tiers.' },
  'content-strategy': { title: 'Content Strategy', titleAr: 'خطة المحتوى', desc: 'Plan your content marketing approach.' },
  'distribution-channels': { title: 'Distribution Channels', titleAr: 'قنوات التوزيع', desc: 'Identify and prioritize distribution channels.' },
  'channel-strategy': { title: 'Channel Strategy', titleAr: 'تفاصيل القنوات', desc: 'Deep-dive into each marketing channel.' },
  'partnerships': { title: 'Partnerships', titleAr: 'الشراكات', desc: 'Identify and plan strategic partnerships.' },
  'launch-event': { title: 'Launch Event', titleAr: 'حدث الإطلاق', desc: 'Plan your launch event or campaign.' },
}

export function LaunchToolPlaceholder() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { toolId } = useParams<{ toolId: string }>()
  const tool = toolId ? LAUNCH_TOOL_NAMES[toolId] : null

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
            <span>{tool?.title ?? toolId}</span>
          </nav>
          <Link to="/demo/launch" className={styles.backLink} aria-label="Back to Launch">←</Link>
        </div>
        <div className={styles.placeholderBlock}>
          <span className={styles.placeholderIcon} aria-hidden>🚧</span>
          <h1 className={styles.placeholderTitle}>{tool?.title ?? 'Launch Tool'}</h1>
          <p className={styles.placeholderTitleAr}>{tool?.titleAr}</p>
          <p className={styles.placeholderDesc}>{tool?.desc}</p>
          <p className={styles.comingSoonText}>This tool is coming soon.</p>
          <p className={styles.comingSoonTextAr}>هذه الأداة قيد الإعداد.</p>
          <Link to="/demo/launch" className={styles.backToLaunchBtn}>← Back to Launch</Link>
        </div>
      </main>
    </div>
  )
}
