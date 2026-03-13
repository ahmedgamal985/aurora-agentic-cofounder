import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { getToolCompletionStatus } from '../utils/toolCompletion'
import layoutStyles from './CommandCenter.module.css'
import styles from './Launch.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const LAUNCH_TOOLS = [
  { id: 'launch-plan', title: 'Launch Plan', titleAr: 'خطة الإطلاق', desc: 'Create a comprehensive launch strategy.', href: '/demo/launch/launch-plan', icon: 'launch-plan' },
  { id: 'mvp-scope', title: 'MVP Scope', titleAr: 'نطاق MVP', desc: 'Define exactly what to build for v1.', href: '/demo/launch/mvp-scope', icon: 'mvp-scope' },
  { id: 'launch-checklist', title: 'Launch Checklist', titleAr: 'شيك لست الإطلاق', desc: 'Pre-launch checklist to ensure nothing is missed.', href: '/demo/launch/launch-checklist', icon: 'launch-checklist' },
  { id: 'marketing-materials', title: 'Marketing Materials', titleAr: 'المواد التسويقية', desc: 'Prepare all marketing assets for launch.', href: '/demo/launch/marketing-materials', icon: 'marketing-materials' },
  { id: 'pr-plan', title: 'PR Plan', titleAr: 'خطة الـ PR', desc: 'Plan your public relations and media outreach.', href: '/demo/launch/pr-plan', icon: 'pr-plan' },
  { id: 'brand-identity', title: 'Brand Identity', titleAr: 'هوية البراند', desc: 'Define your brand look, feel, and voice.', href: '/demo/launch/brand-identity', icon: 'brand-identity' },
  { id: 'landing-brief', title: 'Landing Page Brief', titleAr: 'بريف الـ Landing Page', desc: 'Plan your landing page content and structure.', href: '/demo/launch/landing-brief', icon: 'landing-brief' },
  { id: 'customer-acquisition', title: 'Customer Acquisition', titleAr: 'اكتساب أول عملاء', desc: 'Plan your first 100 customers strategy.', href: '/demo/launch/customer-acquisition', icon: 'customer-acquisition' },
  { id: 'pricing-strategy', title: 'Pricing Strategy', titleAr: 'خطة التسعير', desc: 'Design your pricing model and tiers.', href: '/demo/launch/pricing-strategy', icon: 'pricing-strategy' },
  { id: 'content-strategy', title: 'Content Strategy', titleAr: 'خطة المحتوى', desc: 'Plan your content marketing approach.', href: '/demo/launch/content-strategy', icon: 'content-strategy' },
  { id: 'distribution-channels', title: 'Distribution Channels', titleAr: 'قنوات التوزيع', desc: 'Identify and prioritize distribution channels.', href: '/demo/launch/distribution-channels', icon: 'distribution-channels' },
  { id: 'channel-strategy', title: 'Channel Strategy', titleAr: 'تفاصيل القنوات', desc: 'Deep-dive into each marketing channel.', href: '/demo/launch/channel-strategy', icon: 'channel-strategy' },
  { id: 'partnerships', title: 'Partnerships', titleAr: 'الشراكات', desc: 'Identify and plan strategic partnerships.', href: '/demo/launch/partnerships', icon: 'partnerships' },
  { id: 'launch-event', title: 'Launch Event', titleAr: 'حدث الإطلاق', desc: 'Plan your launch event or campaign.', href: '/demo/launch/launch-event', icon: 'launch-event' },
]

function getToolId(tool: { id: string; href?: string }): string {
  const segment = tool.href?.split('/').filter(Boolean).pop()
  return segment ?? tool.id
}

export function Launch() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const total = LAUNCH_TOOLS.length
  const doneCount = LAUNCH_TOOLS.filter((t) => getToolCompletionStatus(getToolId(t))).length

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
                className={s.id === '03' ? layoutStyles.navItemActive : layoutStyles.navItem}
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
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link to="/demo">Dashboard</Link>
          <span className={styles.breadcrumbSep}>/</span>
          <span>Launch</span>
        </nav>
        <header className={styles.pageHeader}>
          <div>
            <h1 className={styles.pageTitle}>Launch</h1>
            <p className={styles.pageTitleAr}>الإطلاق</p>
            <p className={styles.pageSubtitle}>Tools and checklists to successfully launch your product.</p>
          </div>
          <div className={styles.progressBadge}>
            <span className={styles.progressCount}>{doneCount}/{total}</span>
            <span className={styles.progressLabel}>done</span>
          </div>
        </header>
        <div className={styles.toolList}>
          {LAUNCH_TOOLS.map((tool) => {
            const toolId = getToolId(tool)
            const isComplete = getToolCompletionStatus(toolId)
            return (
            <Link key={tool.id} to={tool.href ?? `/demo/launch/tool/${tool.id}`} className={styles.toolCard}>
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
