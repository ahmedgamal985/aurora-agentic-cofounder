import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { getToolCompletionStatus } from '../utils/toolCompletion'
import layoutStyles from './CommandCenter.module.css'
import styles from './Grow.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const GROW_TOOLS = [
  { id: 'growth-experiments', title: 'Growth Experiments', titleAr: 'تجارب النمو', desc: 'Design and track growth experiments.', href: '/demo/grow/growth-experiments', icon: 'growth-experiments' },
  { id: 'kpi-dashboard', title: 'KPI Dashboard', titleAr: 'لوحة الـ KPIs', desc: 'Track your key performance indicators.', href: '/demo/grow/kpi-dashboard', icon: 'kpi-dashboard' },
  { id: 'ab-testing', title: 'A/B Testing Planner', titleAr: 'اختبارات A/B', desc: 'Plan and track A/B tests systematically.', href: '/demo/grow/ab-testing-planner', icon: 'ab-testing' },
  { id: 'retention-strategy', title: 'Retention Strategy', titleAr: 'استراتيجية الاحتفاظ بالعملاء', desc: 'Reduce churn and increase customer lifetime.', href: '/demo/grow/retention-strategy', icon: 'retention-strategy' },
  { id: 'growth-loops', title: 'Growth Loops', titleAr: 'حلقات النمو', desc: 'Design self-reinforcing growth loops.', href: '/demo/grow/growth-loops', icon: 'growth-loops' },
  { id: 'north-star-metrics', title: 'North Star & Metrics', titleAr: 'المقياس الأهم', desc: 'Define the one metric that matters most.', href: '/demo/grow/north-star-metrics', icon: 'north-star-metrics' },
  { id: 'referral-engine', title: 'Referral Engine', titleAr: 'نظام الإحالات', desc: 'Build a systematic referral program.', href: '/demo/grow/referral-engine', icon: 'referral-engine' },
  { id: 'customer-feedback', title: 'Customer Feedback System', titleAr: 'نظام ملاحظات العملاء', desc: 'Collect and act on customer feedback.', href: '/demo/grow/customer-feedback', icon: 'customer-feedback' },
  { id: 'growth-scorecard', title: 'Growth Scorecard', titleAr: 'بطاقة أداء النمو', desc: 'Weekly growth health check dashboard.', href: '/demo/grow/growth-scorecard', icon: 'growth-scorecard' },
  { id: 'scaling-playbook', title: 'Scaling Playbook', titleAr: 'دليل التوسع', desc: 'Plan how to scale each growth channel.', href: '/demo/grow/scaling-playbook', icon: 'scaling-playbook' },
]

function getToolId(tool: { id: string; href?: string }): string {
  const segment = tool.href?.split('/').filter(Boolean).pop()
  return segment ?? tool.id
}

export function Grow() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const total = GROW_TOOLS.length
  const doneCount = GROW_TOOLS.filter((t) => getToolCompletionStatus(getToolId(t))).length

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
                className={s.id === '04' ? layoutStyles.navItemActive : layoutStyles.navItem}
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
          <span>Grow</span>
        </nav>
        <header className={styles.pageHeader}>
          <div>
            <h1 className={styles.pageTitle}>Grow</h1>
            <p className={styles.pageTitleAr}>النمو</p>
            <p className={styles.pageSubtitle}>Growth frameworks and tools to scale your user base.</p>
          </div>
          <div className={styles.progressBadge}>
            <span className={styles.progressCount}>{doneCount}/{total}</span>
            <span className={styles.progressLabel}>done</span>
          </div>
        </header>
        <div className={styles.toolList}>
          {GROW_TOOLS.map((tool) => {
            const toolId = getToolId(tool)
            const isComplete = getToolCompletionStatus(toolId)
            return (
            <Link key={tool.id} to={tool.href ?? `/demo/grow/tool/${tool.id}`} className={styles.toolCard}>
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
