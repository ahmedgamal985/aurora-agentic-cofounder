import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { AiResultCards } from '../components/AiResultCards'
import { ToolInputBlock } from '../components/ToolInputBlock'
import toolLayoutStyles from '../components/AiToolLayout.module.css'
import { useFoundationAI } from '../hooks/useFoundationAI'
import layoutStyles from './CommandCenter.module.css'
import styles from './CustomerAcquisition.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const DISPLAY_SECTIONS = [
  { id: 'acquisitionChannels', title: 'Top 3 Acquisition Channels', titleAr: 'أهم 3 قنوات اكتساب' },
  { id: 'funnelStages', title: 'Funnel: Awareness → Paid', titleAr: 'القمع: الوعي → الدفع' },
  { id: 'targetCAC', title: 'Target CAC', titleAr: 'تكلفة الاكتساب المستهدفة' },
  { id: 'conversionTargets', title: 'Conversion Rates per Stage', titleAr: 'معدلات التحويل لكل مرحلة' },
  { id: 'retentionStrategy', title: 'Retention Strategy', titleAr: 'استراتيجية الاحتفاظ' },
  { id: 'scalingPlan', title: 'Scaling Plan (100 → 10K)', titleAr: 'خطة التوسع (100 → 10 آلاف)' },
]

const INITIAL_VALUES: Record<string, string> = {}

export function CustomerAcquisition() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('customer-acquisition', INITIAL_VALUES)
  const hasContent = DISPLAY_SECTIONS.some((s) => (values[s.id] ?? '').trim().length > 0)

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
            <span>Customer Acquisition</span>
          </nav>
          <Link to="/demo/launch" className={styles.backLink} aria-label="Back to Launch">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>👥</span>
            <div>
              <h1 className={styles.pageTitle}>Customer Acquisition</h1>
              <p className={styles.pageTitleAr}>اكتساب أول عملاء</p>
              <p className={styles.pageDesc}>Customer Acquisition is the engine that brings users to your product. Answer the question below; AI builds top 3 channels, funnel stages, target CAC, conversion targets, retention, and scaling plan. Dashboard context is used automatically.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="customer-acquisition" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                <AiResultCards sections={DISPLAY_SECTIONS} values={values} onClear={clearSaved} />
                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="customer-acquisition" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>
              </>
            )}
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Customer Acquisition is the engine that brings users to your product. It covers where you&apos;ll find users, how you&apos;ll convert them, what you&apos;ll spend, and how you&apos;ll scale. Without a clear acquisition plan, you&apos;re hoping — not growing.</p>
              <p className={styles.guideTextAr}>اكتساب العملاء هو المحرك الذي يجلب المستخدمين لمنتجك. يغطي أين ستجدهم وكيف ستحولهم وكم ستنفق.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Start with channels where YOU have an unfair advantage</li>
                <li>Map the full funnel — awareness to paid — with specific actions at each stage</li>
                <li>Calculate target CAC using your LTV (Lifetime Value)</li>
                <li>Set conversion targets per funnel stage — measure what matters</li>
                <li>Plan retention from Day 1 — a leaky bucket wastes acquisition spend</li>
                <li>Plan scaling in phases — what works at 100 won&apos;t work at 10K</li>
              </ol>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>EXAMPLE</h4>
              <p className={styles.exampleLabel}>acquisitionChannels</p>
              <p className={styles.exampleText}>1. Twitter/X organic — 10K followers in startup niche, $0, ~200 signups/mo. 2. Product Hunt — one-time launch, ~500 signups Week 1. 3. WhatsApp founder groups — 5 groups (2K+ founders), $0, ~100 signups/mo.</p>
              <p className={styles.exampleLabel}>funnelStages</p>
              <p className={styles.exampleText}>Awareness: Twitter threads + YouTube + founder communities. Interest: Homepage → demo video → testimonials. Trial: Free signup → complete 3 Foundation tools → see output value. Paid: Hit paywall at tool #11 → pricing page → Solo $49/yr.</p>
              <p className={styles.exampleLabel}>targetCAC</p>
              <p className={styles.exampleText}>Target: $8/paid user. LTV = $49/yr × 2.5 years = $122.50. Target LTV:CAC = 15:1. CAC = $8. Organic brings this to $2-3 blended.</p>
              <p className={styles.exampleLabel}>conversionTargets</p>
              <p className={styles.exampleText}>Visit → Signup: 8%. Signup → Active (1 tool): 60%. Active → Trial (3+ tools): 40%. Trial → Paid: 12%. Overall Visit → Paid: 2.3%.</p>
              <p className={styles.exampleLabel}>retentionStrategy</p>
              <p className={styles.exampleText}>Day 1-7: Email sequence pushing first 3 tools. Weekly: Progress report email. Day 14: Re-engagement. Monthly: New tool/feature announcement. Stickiness: All saved data creates switching cost.</p>
              <p className={styles.exampleLabel}>scalingPlan</p>
              <p className={styles.exampleText}>0-100: Personal outreach, beta invites, 5 WhatsApp groups. 100-1K: Weekly Twitter threads, Product Hunt, basic SEO. 1K-5K: Meta ads ($500/mo), affiliate program (20% commission). 5K-10K: Accelerator partnerships, enterprise plans, SEO.</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>At early stage, your #1 channel should be the one where YOU have an unfair advantage. If you have 10K Twitter followers, start there — not Google Ads. Also: measure CAC by channel, not blended. One channel at $2 CAC + one at $50 CAC = $26 blended, but you should kill the $50 one.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>You&apos;re viewing pre-filled data from a sample startup. Set your context on the Command Center and use one question above; AI generates the full Customer Acquisition plan.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
