import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { getToolCompletionStatus } from '../utils/toolCompletion'
import layoutStyles from './CommandCenter.module.css'
import styles from './Foundation.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const FOUNDATION_TOOLS = [
  { id: 'bmc', title: 'Business Model Canvas', titleAr: 'نموذج العمل', desc: 'Map your entire business model on one canvas.', href: '/demo/business-model-canvas', icon: 'canvas' },
  { id: 'vision', title: 'Vision & Mission', titleAr: 'الرؤية والمهمة', desc: 'Define why your startup exists and where it\'s headed.', href: '/demo/foundation/vision-mission', icon: 'target' },
  { id: 'value', title: 'Value Proposition', titleAr: 'القيمة المقدمة', desc: 'Articulate the unique value you deliver to customers.', href: '/demo/foundation/value-proposition', icon: 'diamond' },
  { id: 'audience', title: 'Target Audience', titleAr: 'الجمهور المستهدف', desc: 'Build a detailed profile of your ideal customer.', href: '/demo/foundation/target-audience', icon: 'people' },
  { id: 'problem', title: 'Problem Statement', titleAr: 'المشكلة اللي بتحلها', desc: 'Clearly define the problem you\'re solving.', href: '/demo/foundation/problem-statement', icon: 'search' },
  { id: 'swot', title: 'SWOT Analysis', titleAr: 'تحليل SWOT', desc: 'Analyze strengths, weaknesses, opportunities, and threats.', href: '/demo/foundation/swot-analysis', icon: 'chart' },
  { id: 'pitch', title: 'Elevator Pitch', titleAr: 'الـ Pitch السريع', desc: 'Craft a compelling 30-second pitch.', href: '/demo/foundation/elevator-pitch', icon: 'mic' },
  { id: 'team', title: 'Team Structure', titleAr: 'هيكل الفريق', desc: 'Define your founding team and key roles.', href: '/demo/foundation/team-structure', icon: 'team' },
  { id: 'culture', title: 'Company Culture', titleAr: 'ثقافة الشركة', desc: 'Define the values and culture of your startup.', href: '/demo/foundation/company-culture', icon: 'leaf' },
  { id: 'hiring', title: 'Team Roles & Hiring', titleAr: 'الأدوار والتوظيف', desc: 'Plan your team growth and hiring priorities.', href: '/demo/foundation/team-roles', icon: 'briefcase' },
  { id: 'okrs', title: 'OKRs', titleAr: 'أهداف OKRs', desc: 'Set Objectives and Key Results for your startup.', href: '/demo/foundation/okrs', icon: 'okr' },
]

function getToolId(tool: { id: string; href?: string }): string {
  const segment = tool.href?.split('/').filter(Boolean).pop()
  return segment ?? tool.id
}

export function Foundation() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const total = FOUNDATION_TOOLS.length
  const doneCount = FOUNDATION_TOOLS.filter((t) => getToolCompletionStatus(getToolId(t))).length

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
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link to="/demo">Dashboard</Link>
          <span className={styles.breadcrumbSep}>/</span>
          <span>Foundation</span>
        </nav>
        <header className={styles.pageHeader}>
          <div>
            <h1 className={styles.pageTitle}>Foundation</h1>
            <p className={styles.pageTitleAr}>الأساسيات</p>
            <p className={styles.pageSubtitle}>Everything you need to legally and structurally set up your startup.</p>
          </div>
          <div className={styles.progressBadge}>
            <span className={styles.progressCount}>{doneCount}/{total}</span>
            <span className={styles.progressLabel}>done</span>
          </div>
        </header>
        <div className={styles.toolList}>
          {FOUNDATION_TOOLS.map((tool) => {
            const toolId = getToolId(tool)
            const isComplete = getToolCompletionStatus(toolId)
            return (
            <Link key={tool.id} to={tool.href} className={styles.toolCard}>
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
