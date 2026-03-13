import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import layoutStyles from './CommandCenter.module.css'
import styles from './PlanToolPlaceholder.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const COMING_SOON_TOOLS: Record<string, { title: string; titleAr: string; desc: string }> = {
  'milestones': { title: 'Milestones & Roadmap', titleAr: 'خارطة الطريق', desc: 'Plot your key milestones for the next 12 months.' },
  'product-desc': { title: 'Product Description', titleAr: 'وصف المنتج', desc: 'Describe your product in detail.' },
  'pitch-deck': { title: 'Pitch Deck Builder', titleAr: 'بناء الـ Pitch Deck', desc: 'Build your investor pitch deck content.' },
  'mvp': { title: 'MVP Definition', titleAr: 'تعريف الـ MVP', desc: 'Define your Minimum Viable Product scope.' },
  'dev-roadmap': { title: 'Development Roadmap', titleAr: 'خطة التطوير', desc: 'Plan your product development timeline.' },
  'market-sizing': { title: 'Market Sizing (TAM/SAM/SOM)', titleAr: 'حجم السوق TAM', desc: 'Calculate your total addressable market.' },
  'marketing': { title: 'Marketing Strategy', titleAr: 'خطة التسويق', desc: 'Plan your marketing approach and channels.' },
  'sales': { title: 'Sales Strategy', titleAr: 'خطة المبيعات', desc: 'Design your sales process and pipeline.' },
  'milestone-roadmap': { title: 'Milestone Roadmap', titleAr: 'مراحل التمويل', desc: 'Define strategic milestones tied to funding stages.' },
  'funding': { title: 'Funding Strategy', titleAr: 'خطة التمويل', desc: 'Plan your fundraising approach and timeline.' },
  'funding-strategy': { title: 'Funding Strategy', titleAr: 'خطة التمويل', desc: 'One input → AI builds Stage, Raise & Valuation, Use of Funds, Investor Profile, Timeline, Deal Terms.' },
  'risk': { title: 'Risk Assessment', titleAr: 'تقييم المخاطر', desc: 'Identify and mitigate key business risks.' },
  'risk-assessment': { title: 'Risk Assessment', titleAr: 'تقييم المخاطر', desc: 'One input → AI builds Market, Product, Financial, Team, Regulatory risks + Top 3 + Mitigation.' },
  'fraud-safety-readiness': { title: 'Fraud & Safety Readiness', titleAr: 'جاهزية الاحتيال والأمان', desc: 'AI Agent for user safety: fraud & abuse scenarios + mitigations. Close gaps before launch.' },
  'scam-detector': { title: 'Scam Detector', titleAr: 'كاشف الاحتيال', desc: 'Paste message/email/offer — AI detects scams, fake investments, phishing.' },
  'contract-checker': { title: 'Contract Checker', titleAr: 'مراجعة العقود', desc: 'Upload PDF/DOCX or paste — AI: dangerous terms? Is it fair? Recommendations.' },
  'legal': { title: 'Legal Checklist', titleAr: 'الملف القانوني', desc: 'Cover your legal bases before launch.' },
  'legal-checklist': { title: 'Legal Checklist', titleAr: 'الملف القانوني', desc: 'One input → AI builds Company Formation, Agreements, IP, Compliance, Data Privacy, Insurance.' },
  'unit-econ': { title: 'Unit Economics', titleAr: 'حسابات الوحدة', desc: 'Calculate per-unit profitability — LTV, CAC, gross margin.' },
  'assumptions': { title: 'Assumptions Tracker', titleAr: 'تتبع الافتراضات', desc: 'Track and validate your key business assumptions.' },
  'assumptions-tracker': { title: 'Assumptions Tracker', titleAr: 'تتبع الافتراضات', desc: 'One input → AI builds Customer, Product, Market, Financial assumptions + Validation Status + Next 3 Experiments.' },
  'ip': { title: 'IP Strategy', titleAr: 'حماية الملكية الفكرية', desc: 'Protect your intellectual property.' },
  'ip-strategy': { title: 'IP Strategy', titleAr: 'حماية الملكية الفكرية', desc: 'One input → AI builds IP Asset Inventory, Trademarks, Patents, Trade Secrets, Open Source vs. Proprietary, Timeline & Budget.' },
  'financial-proj': { title: 'Financial Projections', titleAr: 'التوقعات المالية', desc: '3-year financial model with revenue and expense projections.' },
  'financial-projections': { title: 'Financial Projections', titleAr: 'التوقعات المالية', desc: 'One input → AI builds your Financial Projections narrative. Auto-saved, up to 2000 chars.' },
}

export function PlanToolPlaceholder() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { toolId } = useParams<{ toolId: string }>()
  const tool = toolId ? COMING_SOON_TOOLS[toolId] : null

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
            <span>{tool?.title ?? toolId}</span>
          </nav>
          <Link to="/demo/plan" className={styles.backLink} aria-label="Back to Plan">←</Link>
        </div>

        <div className={styles.placeholderBlock}>
          <span className={styles.placeholderIcon} aria-hidden>🚧</span>
          <h1 className={styles.placeholderTitle}>{tool?.title ?? 'Plan Tool'}</h1>
          <p className={styles.placeholderTitleAr}>{tool?.titleAr}</p>
          <p className={styles.placeholderDesc}>{tool?.desc}</p>
          <p className={styles.comingSoonText}>
            This tool is coming soon. We’re building it so you get the same AI-powered experience: one question → full output.
          </p>
          <p className={styles.comingSoonTextAr}>
            هذه الأداة قيد الإعداد. ستكون متاحة قريباً بنفس تجربة الـ AI: سؤال واحد → مخرجات كاملة.
          </p>
          <Link to="/demo/plan" className={styles.backToPlanBtn}>← Back to Plan</Link>
          <p className={styles.hint}>Use the 5 AI-powered Plan tools above in the meantime: Market Research, Competitor Analysis, Go-to-Market, Revenue Model, Lean Canvas.</p>
        </div>
      </main>
    </div>
  )
}
