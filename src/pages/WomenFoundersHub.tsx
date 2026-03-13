import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import layoutStyles from './CommandCenter.module.css'
import styles from './WomenFoundersHub.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const HUB_CARDS = [
  {
    id: 'community',
    title: 'Women Founder Community',
    titleAr: 'مجتمع مؤسسات الأعمال',
    desc: 'Community, Q&A, and experience sharing. Get AI-generated tips, ask questions, and share lessons learned. All saved locally.',
    href: '/demo/women-founders/community',
    icon: '👩‍💼',
  },
  {
    id: 'mentor',
    title: 'Mentor Matching',
    titleAr: 'التواصل مع منتورز وخبراء ومستثمرين',
    desc: 'Connect with mentors, experts, and investors. Describe what you need — AI generates your matching request or intro pitch. Saved locally.',
    href: '/demo/women-founders/mentor-matching',
    icon: '🤝',
  },
  {
    id: 'funding',
    title: 'Funding Opportunities',
    titleAr: 'منح ومسابقات وبرامج دعم',
    desc: 'Grants, competitions, and support programs. Share your context — AI builds a tailored guide (where to look, how to prepare). Saved locally.',
    href: '/demo/women-founders/funding',
    icon: '💰',
  },
]

export function WomenFoundersHub() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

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
            <Link to="/demo/financials" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
              <span className={layoutStyles.navItemNum}>05</span>
              <span>Financials</span>
              <span className={layoutStyles.navItemAr}>الأرقام</span>
            </Link>
          </div>
          <div className={layoutStyles.navGroup}>
            <div className={layoutStyles.navGroupTitle}>WOMEN FOUNDERS</div>
            <div className={layoutStyles.navGroupTitleAr}>لمؤسسات الأعمال</div>
            <Link to="/demo/women-founders" className={layoutStyles.navItemActive} onClick={() => setSidebarOpen(false)}>
              <span className={layoutStyles.navItemNum}>06</span>
              <span>Hub</span>
              <span className={layoutStyles.navItemAr}>الرئيسية</span>
            </Link>
            <Link to="/demo/women-founders/community" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
              <span className={layoutStyles.navItemAr}>Community</span>
            </Link>
            <Link to="/demo/women-founders/mentor-matching" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
              <span className={layoutStyles.navItemAr}>Mentor Matching</span>
            </Link>
            <Link to="/demo/women-founders/funding" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
              <span className={layoutStyles.navItemAr}>Funding</span>
            </Link>
          </div>
        </nav>
        <SidebarUserBlock layoutStyles={layoutStyles} />
      </aside>
      <main className={layoutStyles.main}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link to="/demo" className={styles.breadcrumbLink}>Dashboard</Link>
          <span className={styles.breadcrumbSep}>/</span>
          <span>Women Founders</span>
        </nav>
        <header className={styles.pageHeader}>
          <span className={styles.pageIcon} aria-hidden>👩‍💼</span>
          <div>
            <h1 className={styles.pageTitle}>Women Founder Community</h1>
            <p className={styles.pageTitleAr}>مجتمع مؤسسات الأعمال — منح، منتورز، مشاركة خبرات</p>
            <p className={styles.pageSubtitle}>Aurora supports women founders with community, mentor matching, and funding opportunities. All tools use AI and save locally. Choose a section below.</p>
          </div>
        </header>
        <div className={styles.cardGrid}>
          {HUB_CARDS.map((card) => (
            <Link key={card.id} to={card.href} className={styles.hubCard}>
              <span className={styles.hubCardIcon} aria-hidden>{card.icon}</span>
              <h2 className={styles.hubCardTitle}>{card.title}</h2>
              <p className={styles.hubCardTitleAr}>{card.titleAr}</p>
              <p className={styles.hubCardDesc}>{card.desc}</p>
              <span className={styles.hubCardCta}>Open →</span>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
}
