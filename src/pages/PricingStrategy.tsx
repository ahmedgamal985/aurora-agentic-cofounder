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
import styles from './PricingStrategy.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const DISPLAY_SECTIONS = [
  { id: 'pricingModel', title: 'Pricing Model', titleAr: 'نموذج التسعير' },
  { id: 'pricingTiers', title: 'Pricing Tiers', titleAr: 'مستويات التسعير' },
  { id: 'valueJustification', title: 'Value Justification', titleAr: 'تبرير القيمة' },
  { id: 'competitorPricing', title: 'Competitor Pricing Landscape', titleAr: 'تسعير المنافسين' },
  { id: 'discountStrategy', title: 'Discount & Launch Pricing', titleAr: 'استراتيجية الخصومات' },
  { id: 'pricingExperiments', title: 'Pricing Experiments (90 Days)', titleAr: 'تجارب التسعير (90 يوم)' },
]

const INITIAL_VALUES: Record<string, string> = {}

export function PricingStrategy() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('pricing-strategy', INITIAL_VALUES)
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
            <span>Pricing Strategy</span>
          </nav>
          <Link to="/demo/launch" className={styles.backLink} aria-label="Back to Launch">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>💰</span>
            <div>
              <h1 className={styles.pageTitle}>Pricing Strategy</h1>
              <p className={styles.pageTitleAr}>خطة التسعير</p>
              <p className={styles.pageDesc}>Pricing Strategy determines how you capture value. Answer the question below; AI builds pricing model, tiers, value justification, competitor landscape, discount strategy, and 90-day experiments. Dashboard context is used automatically.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="pricing-strategy" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                <AiResultCards sections={DISPLAY_SECTIONS} values={values} onClear={clearSaved} />
                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="pricing-strategy" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>
              </>
            )}
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Pricing Strategy determines how you capture value from the product you&apos;ve built. Get it right and revenue grows naturally. Get it wrong and even a great product struggles. Pricing is not a number — it&apos;s a strategy that affects acquisition, conversion, retention, and brand perception.</p>
              <p className={styles.guideTextAr}>استراتيجية التسعير تحدد كيف تحقق القيمة من منتجك. التسعير ليس رقماً — إنه استراتيجية تؤثر على كل شيء.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Choose a pricing model that matches your product type</li>
                <li>Design 2-3 tiers — the middle one should be the obvious choice</li>
                <li>Justify price with value comparison, not cost comparison</li>
                <li>Study competitor pricing to find your positioning gap</li>
                <li>Plan launch pricing (discounts create urgency)</li>
                <li>Commit to 90 days of pricing experiments — your first price is a guess</li>
              </ol>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>EXAMPLE</h4>
              <p className={styles.exampleLabel}>pricingModel</p>
              <p className={styles.exampleText}>Freemium + Annual subscription. Free tier (10 tools) hooks users. Solo ($49/yr) unlocks everything. Lifetime ($99) for early adopters creates urgency and cash upfront.</p>
              <p className={styles.exampleLabel}>pricingTiers</p>
              <p className={styles.exampleText}>FREE ($0/forever) → 10 Foundation tools + basic outputs → Target: Curious founders. SOLO ($49/yr) ★ Most Popular → All 47 tools + AI advisor + PDF export + priority support → Target: Active founders building now. LIFETIME ($99 one-time, was $199) → Everything forever + all future tools + beta access → Target: Committed founders (500 seats only).</p>
              <p className={styles.exampleLabel}>valueJustification</p>
              <p className={styles.exampleText}>$49/yr = $4/month. Alternatives: Consultant ($5-10K), MBA ($50-100K), incubator (5-10% equity), doing it alone (3-6 months + $10-50K wasted). Agentic Co-Founder = 80% of consultant value at 1% cost.</p>
              <p className={styles.exampleLabel}>competitorPricing</p>
              <p className={styles.exampleText}>IdeaBuddy: $15/mo ($180/yr) — English only. LivePlan: $20/mo ($240/yr) — No Arabic, complex. Strategyzer: $500/yr — Enterprise, overkill for pre-seed. Aurora Agentic Co-Founder: $49/yr — cheapest AND only bilingual option in market.</p>
              <p className={styles.exampleLabel}>discountStrategy</p>
              <p className={styles.exampleText}>Launch week: 50% off ($24.50/yr). Lifetime: $99 (was $199) — 500 seats, counter on page. AppSumo: Explore $59 tier. Annual only — no monthly option (reduces churn, simpler).</p>
              <p className={styles.exampleLabel}>pricingExperiments</p>
              <p className={styles.exampleText}>Month 1: A/B test $49 vs $69 (conversion rate). Month 2: Test 3 tiers vs 2 tiers (drop free?). Month 3: Lifetime $99 vs $149. Ongoing: A/B test pricing page layout.</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Price higher than you think. You can always lower — raising is brutally hard. Early adopters accept premium prices for early access. Also: always show 3 tiers — the middle one sells best (anchoring effect). And NEVER show a monthly price if annual is your goal — it anchors people to a lower number.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>You&apos;re viewing pre-filled data from a sample startup. Set your context on the Command Center and use one question above; AI generates the full Pricing Strategy.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
