import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { getToolCompletionStatus } from '../utils/toolCompletion'
import layoutStyles from './CommandCenter.module.css'
import styles from './Plan.module.css'

function getToolId(tool: { id: string; href?: string }): string {
  const segment = tool.href?.split('/').filter(Boolean).pop()
  return segment ?? tool.id
}

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const PLAN_TOOLS = [
  { id: 'market-research', title: 'Market Research', titleAr: 'دراسة السوق', desc: 'One question → AI builds TAM/SAM/SOM, trends, sources.', href: '/demo/plan/market-research', icon: 'research', ai: true },
  { id: 'competitor', title: 'Competitor Analysis', titleAr: 'تحليل المنافسين', desc: 'One question → AI maps competitors and your unfair advantage.', href: '/demo/plan/competitor-analysis', icon: 'compete', ai: true },
  { id: 'gtm', title: 'Go-to-Market Strategy', titleAr: 'خطة دخول السوق', desc: 'One question → AI builds launch market, channels, 90-day goal.', href: '/demo/plan/go-to-market-strategy', icon: 'rocket', ai: true },
  { id: 'revenue', title: 'Revenue Model', titleAr: 'مصادر الدخل', desc: 'One question → AI builds model, tiers, ARPU, LTV, CAC.', href: '/demo/plan/revenue-model', icon: 'money', ai: true },
  { id: 'lean', title: 'Lean Canvas', titleAr: 'لوحة الرشيقة', desc: 'One question → AI fills the full one-page Lean Canvas.', href: '/demo/plan/lean-canvas', icon: 'doc', ai: true },
  { id: 'milestones', title: 'Milestones & Roadmap', titleAr: 'خارطة الطريق', desc: 'Plot your key milestones for the next 12 months. One input → AI fills 4 quarters + North Star.', href: '/demo/plan/milestones-roadmap', icon: 'map' },
  { id: 'product-desc', title: 'Product Description', titleAr: 'وصف المنتج', desc: 'One input → AI fills what it is, who it\'s for, problem, features, how it works, differentiator.', href: '/demo/plan/product-description', icon: 'product' },
  { id: 'pitch-deck', title: 'Pitch Deck', titleAr: 'عرض المستثمرين', desc: 'One input → AI generates all 12 slides: Cover, Problem, Solution, Market, Business Model, Traction, Competition, Team, Financials, The Ask, Vision, Contact.', href: '/demo/plan/pitch-deck', icon: 'pitch' },
  { id: 'mvp-definition', title: 'MVP Definition', titleAr: 'تعريف الـ MVP', desc: 'One input → AI fills Core Hypothesis, Must-Have Features (max 5), Nice-to-Have, Success Metrics (3), Build Timeline, Build Approach. Auto-saved and reflected in dashboard.', href: '/demo/plan/mvp-definition', icon: 'mvp' },
  { id: 'development-roadmap', title: 'Development Roadmap', titleAr: 'خطة التطوير', desc: 'One input → AI builds full roadmap: Q1 (Core/MVP), Q2 (Growth), Q3 (Scale), Q4 (Expansion), Tech Stack, Tech Debt & Migration. Auto-saved.', href: '/demo/plan/development-roadmap', icon: 'calendar' },
  { id: 'market-sizing', title: 'Market Sizing', titleAr: 'حجم السوق (TAM/SAM/SOM)', desc: 'One input → AI builds TAM (top-down + bottom-up), SAM with filters, SOM calculation, growth drivers, data sources. Auto-saved.', href: '/demo/plan/market-sizing', icon: 'sizing' },
  { id: 'marketing-strategy', title: 'Marketing Strategy', titleAr: 'خطة التسويق', desc: 'One input → AI builds Positioning, 3 Core Messages, Top 3 Channels, Content Strategy, Monthly Budget, Marketing KPIs. Auto-saved.', href: '/demo/plan/marketing-strategy', icon: 'marketing' },
  { id: 'sales-strategy', title: 'Sales Strategy', titleAr: 'خطة المبيعات', desc: 'One input → AI builds Sales Model, ICP, Sales Cycle, Top 5 Objections + Responses, Pricing & Negotiation, Quarterly Targets. Auto-saved, interactive cards.', href: '/demo/plan/sales-strategy', icon: 'sales' },
  { id: 'milestone-roadmap', title: 'Milestone Roadmap', titleAr: 'مراحل التمويل', desc: 'One input → AI builds Pre-Seed, Seed, Series A milestones + Team, Product, Revenue milestones. Auto-saved, interactive cards.', href: '/demo/plan/milestone-roadmap', icon: 'milestone' },
  { id: 'funding-strategy', title: 'Funding Strategy', titleAr: 'خطة التمويل', desc: 'One input → AI builds Stage, Raise & Valuation, Use of Funds, Investor Profile, Timeline, Deal Terms. Auto-saved, interactive cards.', href: '/demo/plan/funding-strategy', icon: 'funding' },
  { id: 'risk-assessment', title: 'Risk Assessment', titleAr: 'تقييم المخاطر', desc: 'One input → AI builds Market, Product, Financial, Team, Regulatory risks + Top 3 + Mitigation. Auto-saved, interactive cards.', href: '/demo/plan/risk-assessment', icon: 'risk' },
  { id: 'fraud-safety-readiness', title: 'Fraud & Safety Readiness', titleAr: 'جاهزية الاحتيال والأمان', desc: 'AI Agent for user safety: fraud & abuse scenarios + mitigations. Close gaps before launch. For women founders and all founders.', href: '/demo/plan/fraud-safety-readiness', icon: 'safety' },
  { id: 'scam-detector', title: 'Scam Detector', titleAr: 'كاشف الاحتيال', desc: 'Paste message, email, or offer — AI detects fraudulent messages, fake investment offers, phishing. Verdict + red flags + recommendation.', href: '/demo/plan/scam-detector', icon: 'scam' },
  { id: 'contract-checker', title: 'Contract Checker', titleAr: 'مراجعة العقود', desc: 'Upload PDF or DOCX (or paste text). AI says: dangerous terms? Is the contract fair? Recommendations. Auto-saved.', href: '/demo/plan/contract-checker', icon: 'contract' },
  { id: 'legal-checklist', title: 'Legal Checklist', titleAr: 'الملف القانوني', desc: 'One input → AI builds Company Formation, Key Agreements, IP, Compliance, Data Privacy & Terms, Insurance. Auto-saved, interactive cards.', href: '/demo/plan/legal-checklist', icon: 'legal' },
  { id: 'unit-economics', title: 'Unit Economics', titleAr: 'حسابات الوحدة', desc: 'Interactive calculator: ARPU, COGS, CAC by channel, churn → LTV, ratio, payback. AI summary. Synced with Financials.', href: '/demo/plan/unit-economics', icon: 'unit' },
  { id: 'assumptions-tracker', title: 'Assumptions Tracker', titleAr: 'تتبع الافتراضات', desc: 'One input → AI builds Customer, Product, Market, Financial assumptions + Validation Status + Next 3 Experiments. Auto-saved, interactive cards.', href: '/demo/plan/assumptions-tracker', icon: 'assumptions' },
  { id: 'ip-strategy', title: 'IP Strategy', titleAr: 'حماية الملكية الفكرية', desc: 'One input → AI builds IP Asset Inventory, Trademarks, Patents, Trade Secrets, Open Source vs. Proprietary, Timeline & Budget. Auto-saved, interactive cards.', href: '/demo/plan/ip-strategy', icon: 'ip' },
  { id: 'financial-projections', title: 'Financial Projections', titleAr: 'التوقعات المالية', desc: 'One input → AI builds your Financial Projections narrative (revenue, costs, growth, targets). Auto-saved, up to 2000 chars.', href: '/demo/plan/financial-projections', icon: 'financial' },
]

export function Plan() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const total = PLAN_TOOLS.length
  const doneCount = PLAN_TOOLS.filter((t) => getToolCompletionStatus(getToolId(t))).length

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
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link to="/demo">Dashboard</Link>
          <span className={styles.breadcrumbSep}>/</span>
          <span>Plan</span>
        </nav>
        <header className={styles.pageHeader}>
          <div>
            <h1 className={styles.pageTitle}>Plan</h1>
            <p className={styles.pageTitleAr}>الخطة</p>
            <p className={styles.pageSubtitle}>Strategic frameworks to validate and plan your business. All tools below are 100% AI-powered: one question → full plan.</p>
          </div>
          <div className={styles.progressBadge}>
            <span className={styles.progressCount}>{doneCount}/{total}</span>
            <span className={styles.progressLabel}>done</span>
          </div>
        </header>

        <div className={styles.toolList}>
          {PLAN_TOOLS.map((tool, index) => {
            const toolId = getToolId(tool)
            const isComplete = getToolCompletionStatus(toolId)
            const showAi = 'ai' in tool && (tool as { ai?: boolean }).ai
            return (
              <Link key={tool.id} to={tool.href ?? `/demo/plan/tool/${tool.id}`} className={styles.toolCard} style={{ animationDelay: `${index * 0.04}s` }}>
                <span className={styles.toolIcon} data-icon={tool.icon} aria-hidden />
                <div className={styles.toolContent}>
                  <div className={styles.toolTitleRow}>
                    <h3 className={styles.toolTitle}>{tool.title}</h3>
                    {showAi && <span className={styles.aiBadge}>AI</span>}
                    {isComplete && <span className={styles.doneLabel}>Done <span className={styles.doneCheck}>✓</span></span>}
                  </div>
                  <p className={styles.toolTitleAr}>{tool.titleAr}</p>
                  <p className={styles.toolDesc}>{tool.desc}</p>
                  <div className={styles.toolBar} />
                </div>
                <span className={styles.toolArrow} aria-hidden>→</span>
              </Link>
            )
          })}
        </div>
      </main>
    </div>
  )
}
