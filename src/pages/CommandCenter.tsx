import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { useStartupContext } from '../context/StartupContext'
import {
  getRunwayFromStorage,
  getValuationFromStorage,
  getUnitEconomicsFromStorage,
  getMrrFromStorage,
  getToolsDoneTotal,
  getHealthSnapshot,
  formatCurrency,
  formatCurrencyCompact,
} from '../utils/dashboardMetrics'
import { loadOnboardingFromStorage, getStageLabel, getStageLabelAr } from '../utils/onboarding'
import styles from './CommandCenter.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const CURRENCIES = [
  { code: 'SAR', name: 'Saudi Riyal' },
  { code: 'USD', name: 'US Dollar' },
  { code: 'EGP', name: 'Egyptian Pound' },
  { code: 'EUR', name: 'Euro' },
  { code: 'GBP', name: 'British Pound' },
  { code: 'AED', name: 'UAE Dirham' },
  { code: 'KWD', name: 'Kuwaiti Dinar' },
  { code: 'BHD', name: 'Bahraini Dinar' },
  { code: 'QAR', name: 'Qatari Riyal' },
  { code: 'OMR', name: 'Omani Rial' },
  { code: 'JOD', name: 'Jordanian Dinar' },
  { code: 'LBP', name: 'Lebanese Pound' },
  { code: 'TND', name: 'Tunisian Dinar' },
  { code: 'MAD', name: 'Moroccan Dirham' },
  { code: 'TRY', name: 'Turkish Lira' },
  { code: 'INR', name: 'Indian Rupee' },
]

const CURRENCY_STORAGE_KEY = 'aurora-project-currency'

const JOURNEY_SECTIONS: Array<{ id: string; title: string; titleAr: string; sectionKey: 'foundation' | 'plan' | 'launch' | 'grow' | 'financials' }> = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات', sectionKey: 'foundation' },
  { id: '02', title: 'Plan', titleAr: 'الخطة', sectionKey: 'plan' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق', sectionKey: 'launch' },
  { id: '04', title: 'Grow', titleAr: 'النمو', sectionKey: 'grow' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام', sectionKey: 'financials' },
]

function buildMetricsFromStorage(): Array<{ label: string; value: string; sub: string; color: string }> {
  const runway = getRunwayFromStorage()
  const valuation = getValuationFromStorage()
  const unitEcon = getUnitEconomicsFromStorage()
  const mrr = getMrrFromStorage()
  const { done: toolsDone, total: toolsTotal } = getToolsDoneTotal()

  const runwayValue = runway.runwayMonths != null ? `${runway.runwayMonths.toFixed(1)} mo` : '—'
  const runwaySub = runway.hasData ? `${formatCurrencyCompact(runway.cashBalance)} cash` : 'From Runway tool'

  const valuationValue = valuation.hasData ? formatCurrency(valuation.value) : '—'
  const valuationSub = valuation.methodLabel || 'From Valuation tool'

  const ltvcacValue = unitEcon.hasData && unitEcon.ltvcacRatio > 0 ? `${unitEcon.ltvcacRatio.toFixed(1)}:1` : '—'
  const ltvcacSub = unitEcon.hasData ? `LTV: ${formatCurrencyCompact(unitEcon.ltv)} - CAC: ${formatCurrencyCompact(unitEcon.cac)}` : 'From Unit Economics'

  const mrrValue = mrr > 0 ? formatCurrencyCompact(mrr) : '—'
  const mrrSub = 'Monthly recurring'

  const paybackValue = unitEcon.paybackMonths != null ? `${unitEcon.paybackMonths.toFixed(1)} mo` : '—'
  const paybackSub = 'Time to recover'

  return [
    { label: 'RUNWAY', value: runwayValue, sub: runwaySub, color: 'blue' },
    { label: 'VALUATION', value: valuationValue, sub: valuationSub, color: 'purple' },
    { label: 'LTV:CAC', value: ltvcacValue, sub: ltvcacSub, color: 'green' },
    { label: 'TOOLS DONE', value: `${toolsDone} / ${toolsTotal}`, sub: 'Across all sections', color: 'orange' },
    { label: 'MRR', value: mrrValue, sub: mrrSub, color: 'green' },
    { label: 'PAYBACK', value: paybackValue, sub: paybackSub, color: 'cyan' },
  ]
}

function buildHealthSnapshotFromStorage(): Array<{ label: string; labelAr: string; value: string; valueColor: string; sub?: string; check?: boolean }> {
  const h = getHealthSnapshot()
  const mrrVal = h.mrr > 0 ? formatCurrencyCompact(h.mrr) : '—'
  const grossVal = h.grossMarginPct > 0 ? `${h.grossMarginPct.toFixed(1)}%` : '—'
  const tamVal = h.tam != null && h.tam > 0 ? formatCurrency(h.tam) : '—'
  const cacPaybackVal = h.cacPaybackMonths != null ? `${h.cacPaybackMonths.toFixed(1)} mo` : '—'
  const netBurnVal = h.netBurn !== 0 ? `${formatCurrencyCompact(Math.abs(h.netBurn))}/mo` : '—'
  return [
    { label: 'MRR', labelAr: 'الإيراد الشهري', value: mrrVal, valueColor: 'green' },
    { label: 'GROSS MARGIN', labelAr: 'هامش الربح', value: grossVal, valueColor: 'green', check: h.grossMarginPct >= 70 },
    { label: 'TAM', labelAr: 'حجم السوق', value: tamVal, valueColor: 'blue' },
    { label: 'CAC PAYBACK', labelAr: 'فترة استرداد الـ CAC', value: cacPaybackVal, valueColor: 'green', check: h.cacPaybackMonths != null && h.cacPaybackMonths <= 12 },
    { label: 'NET BURN', labelAr: 'صافي الحرق الشهري', value: netBurnVal, valueColor: 'orange' },
  ]
}

export function CommandCenter() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [metrics, setMetrics] = useState(() => buildMetricsFromStorage())
  const [toolsTotal, setToolsTotal] = useState(() => getToolsDoneTotal())
  const [healthSnapshot, setHealthSnapshot] = useState(() => buildHealthSnapshotFromStorage())
  const [currency, setCurrency] = useState(() => {
    try {
      return localStorage.getItem(CURRENCY_STORAGE_KEY) || 'SAR'
    } catch { return 'SAR' }
  })

  useEffect(() => {
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, currency)
    } catch (_) {}
  }, [currency])

  const refreshDashboard = useCallback(() => {
    setMetrics(buildMetricsFromStorage())
    setToolsTotal(getToolsDoneTotal())
    setHealthSnapshot(buildHealthSnapshotFromStorage())
  }, [])

  useEffect(() => {
    refreshDashboard()
  }, [refreshDashboard])

  useEffect(() => {
    const onStorage = () => refreshDashboard()
    window.addEventListener('storage', onStorage)
    const onFocus = () => refreshDashboard()
    window.addEventListener('focus', onFocus)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('focus', onFocus)
    }
  }, [refreshDashboard])

  const greeting = 'Good evening'
  const { userName, name: projectName } = useStartupContext()
  const onboarding = loadOnboardingFromStorage()
  const stageLabel = onboarding.stage ? getStageLabel(onboarding.stage) : ''
  const stageLabelAr = onboarding.stage ? getStageLabelAr(onboarding.stage) : ''
  const readinessPct = toolsTotal.total > 0 ? Math.round((toolsTotal.done / toolsTotal.total) * 100) : 0
  const readinessBars = [
    { name: 'Foundation', pct: toolsTotal.bySection.foundation.pct },
    { name: 'Plan', pct: toolsTotal.bySection.plan.pct },
    { name: 'Launch', pct: toolsTotal.bySection.launch.pct },
    { name: 'Grow', pct: toolsTotal.bySection.grow.pct },
    { name: 'Financials', pct: toolsTotal.bySection.financials.pct },
  ]

  return (
    <div className={styles.layout}>
      <button
        type="button"
        className={styles.menuToggle}
        onClick={() => setSidebarOpen((o) => !o)}
        aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={sidebarOpen}
      >
        <span className={styles.menuToggleBar} />
        <span className={styles.menuToggleBar} />
        <span className={styles.menuToggleBar} />
      </button>
      <div
        className={styles.sidebarBackdrop}
        data-open={sidebarOpen}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />
      <aside className={styles.sidebar} data-open={sidebarOpen}>
        <SidebarProjectHeader layoutStyles={styles} stageAr={stageLabelAr || undefined} />
        <SidebarSearch layoutStyles={styles} onSelect={() => setSidebarOpen(false)} />
        <nav className={styles.nav}>
          <div className={styles.navGroup}>
            <div className={styles.navGroupTitle}>OVERVIEW</div>
            <div className={styles.navGroupTitleAr}>نظرة عامة</div>
            <Link to="/demo" className={styles.navItemActive} onClick={() => setSidebarOpen(false)}>
              <span className={styles.navItemIcon}>00</span>
              <span>Command Center</span>
              <span className={styles.navItemAr}>مركز القيادة</span>
              <span className={styles.navItemArrow} aria-hidden>→</span>
            </Link>
          </div>
          <div className={styles.navGroup}>
            <div className={styles.navGroupTitle}>BUILD</div>
            <div className={styles.navGroupTitleAr}>البناء</div>
            {SIDEBAR_SECTIONS.slice(0, 4).map((s) => (
              <Link
                key={s.id}
                to={s.id === '01' ? '/demo/foundation' : s.id === '02' ? '/demo/plan' : s.id === '03' ? '/demo/launch' : '/demo/grow'}
                className={styles.navItem}
                onClick={() => setSidebarOpen(false)}
              >
                <span className={styles.navItemNum}>{s.id}</span>
                <span>{s.title}</span>
                <span className={styles.navItemAr}>{s.titleAr}</span>
              </Link>
            ))}
          </div>
          <div className={styles.navGroup}>
            <div className={styles.navGroupTitle}>MANAGE</div>
            <div className={styles.navGroupTitleAr}>الإدارة</div>
            <Link to="/demo/financials" className={styles.navItem} onClick={() => setSidebarOpen(false)}>
              <span className={styles.navItemNum}>05</span>
              <span>Financials</span>
              <span className={styles.navItemAr}>الأرقام</span>
            </Link>
          </div>
          <div className={styles.navGroup}>
            <div className={styles.navGroupTitle}>WOMEN FOUNDERS</div>
            <div className={styles.navGroupTitleAr}>لمؤسسات الأعمال</div>
            <Link to="/demo/women-founders" className={styles.navItem} onClick={() => setSidebarOpen(false)}>
              <span className={styles.navItemNum}>06</span>
              <span>Community & Funding</span>
              <span className={styles.navItemAr}>مجتمع · منتورز · منح</span>
            </Link>
          </div>
        </nav>
        <SidebarUserBlock layoutStyles={styles} />
      </aside>
      <main className={styles.main}>
        <header className={styles.mainHeader}>
          <div>
            <h1 className={styles.mainTitle}>COMMAND CENTER</h1>
            <p className={styles.mainTitleAr}>مركز القيادة</p>
            <p className={styles.greeting}>{greeting}, {userName} 👋</p>
            <p className={styles.supportLine}>Aurora supports women founders and all entrepreneurs. Your API keys stay on your device (BYOK).</p>
          </div>
          <div className={styles.headerRight}>
            <div className={styles.projectContextBadge} aria-label="Project details from Start Free">
              <span className={styles.projectContextName}>{projectName?.trim() || 'Your startup'}</span>
              {stageLabel && <span className={`${styles.projectContextTag} ${styles.projectContextTagStage}`}>{stageLabel.toUpperCase()}</span>}
              <span className={styles.projectContextTag}>{currency}</span>
              {(onboarding.industry || onboarding.tagline) && (
                <p className={styles.projectContextMeta}>
                  {[onboarding.industry, onboarding.tagline].filter(Boolean).join(' · ')}
                </p>
              )}
            </div>
            <div className={styles.brandBadge}>
              <span className={styles.brandName}>Aurora Agentic Co-Founder</span>
              <p className={styles.currencyHint}>Project currency — used for all financial tools. You can change it below.</p>
              <div className={styles.currencyRow}>
                <select
                  className={styles.currencySelect}
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  aria-label="Project currency"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>{c.code} — {c.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </header>

        <Link to="/demo/business-model-canvas" className={styles.banner}>
          <span className={styles.bannerIcon} aria-hidden>📁</span>
          <div className={styles.bannerContent}>
            <div className={styles.bannerTitleRow}>
              <h2 className={styles.bannerTitle}>Business Model Canvas</h2>
              <span className={styles.bannerBadge}>EPIC TOOL</span>
            </div>
            <p className={styles.bannerDesc}>
              Map your entire business model on one visual canvas — the most important strategic tool for any startup.
            </p>
          </div>
          <span className={styles.bannerArrow} aria-hidden>→</span>
        </Link>

        <Link to="/demo/women-founders" className={styles.womenFoundersCard}>
          <span className={styles.womenFoundersIcon} aria-hidden>👩‍💼</span>
          <div className={styles.womenFoundersContent}>
            <h2 className={styles.womenFoundersTitle}>Women Founder Community</h2>
            <p className={styles.womenFoundersTitleAr}>مجتمع · منتورز · منح ومسابقات وبرامج دعم</p>
            <p className={styles.womenFoundersDesc}>
              Community, Q&A, experience sharing. Mentor matching with mentors, experts, and investors. Funding opportunities: grants, competitions, support programs. All AI-powered, saved locally.
            </p>
          </div>
          <span className={styles.womenFoundersArrow} aria-hidden>→</span>
        </Link>

        <section className={styles.healthSnapshot} aria-label="Startup health snapshot">
          <h3 className={styles.healthSnapshotTitle}>STARTUP HEALTH SNAPSHOT</h3>
          <p className={styles.healthSnapshotTitleAr}>ملخص الأرقام</p>
          <div className={styles.healthSnapshotGrid}>
            {healthSnapshot.map((card) => (
              <div key={card.label} className={styles.healthCard} data-value-color={card.valueColor}>
                <div className={styles.healthCardLabelRow}>
                  <span className={styles.healthCardLabel}>{card.label}</span>
                  {card.check && <span className={styles.healthCardCheck} aria-hidden>✓</span>}
                </div>
                <p className={styles.healthCardLabelAr}>{card.labelAr}</p>
                <div className={styles.healthCardValue}>{card.value}</div>
              </div>
            ))}
          </div>
        </section>

        <section className={styles.foundationToolsSection}>
          <h3 className={styles.foundationToolsTitle}>FOUNDATION TOOLS</h3>
          <p className={styles.foundationToolsTitleAr}>أدوات الأساس — سؤال واحد لكل أداة، الـ AI يبني الباقي</p>
          <div className={styles.foundationToolsGrid}>
            <Link to="/demo/foundation/vision-mission" className={styles.foundationToolCard}>Vision & Mission</Link>
            <Link to="/demo/foundation/value-proposition" className={styles.foundationToolCard}>Value Proposition</Link>
            <Link to="/demo/foundation/target-audience" className={styles.foundationToolCard}>Target Audience</Link>
            <Link to="/demo/foundation/problem-statement" className={styles.foundationToolCard}>Problem Statement</Link>
            <Link to="/demo/foundation/swot-analysis" className={styles.foundationToolCard}>SWOT Analysis</Link>
            <Link to="/demo/foundation/elevator-pitch" className={styles.foundationToolCard}>Elevator Pitch</Link>
            <Link to="/demo/foundation/team-structure" className={styles.foundationToolCard}>Team Structure</Link>
            <Link to="/demo/foundation/company-culture" className={styles.foundationToolCard}>Company Culture</Link>
            <Link to="/demo/foundation/team-roles" className={styles.foundationToolCard}>Team Roles</Link>
            <Link to="/demo/foundation/okrs" className={styles.foundationToolCard}>OKRs</Link>
          </div>
        </section>

        <section className={styles.foundationToolsSection}>
          <h3 className={styles.foundationToolsTitle}>PLAN TOOLS — 100% AI</h3>
          <p className={styles.foundationToolsTitleAr}>أدوات الخطة — مدخلات بسيطة، خطة متكاملة</p>
          <div className={styles.foundationToolsGrid}>
            <Link to="/demo/plan/market-research" className={styles.foundationToolCard}>Market Research</Link>
            <Link to="/demo/plan/competitor-analysis" className={styles.foundationToolCard}>Competitor Analysis</Link>
            <Link to="/demo/plan/go-to-market-strategy" className={styles.foundationToolCard}>Go-to-Market</Link>
            <Link to="/demo/plan/revenue-model" className={styles.foundationToolCard}>Revenue Model</Link>
            <Link to="/demo/plan/lean-canvas" className={styles.foundationToolCard}>Lean Canvas</Link>
          </div>
        </section>

        <div className={styles.grid}>
          <section className={styles.readinessCard}>
            <h3 className={styles.readinessTitle}>STARTUP READINESS SCORE</h3>
            <div className={styles.readinessBody}>
              <div className={styles.readinessCircle}>
                <span className={styles.readinessPct}>{readinessPct}%</span>
              </div>
              <div className={styles.readinessText}>
                <p className={styles.readinessLine}>Your startup is {readinessPct}% ready to launch</p>
                <p className={styles.readinessToolsCount}>{toolsTotal.total} tools across 5 sections · Women Founders hub</p>
                <ul className={styles.readinessBars}>
                  {readinessBars.map((r) => (
                    <li key={r.name}>
                      <span className={styles.barLabel}>{r.name}</span>
                      <div className={styles.barTrack}>
                        <div className={styles.barFill} style={{ width: `${r.pct}%` }} />
                      </div>
                      <span className={styles.barPct}>{r.pct}%</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
          <div className={styles.metricsGrid}>
            {metrics.map((m) => (
              <div key={m.label} className={styles.metricCard} data-color={m.color}>
                <div className={styles.metricLabel}>{m.label}</div>
                <div className={styles.metricValue}>{m.value}</div>
                <div className={styles.metricSub}>{m.sub}</div>
              </div>
            ))}
          </div>
        </div>

        <section className={styles.journey}>
          <h3 className={styles.journeyTitle}>STARTUP JOURNEY</h3>
          <p className={styles.journeyTitleAr}>رحلة شركتك الناشئة</p>
          {JOURNEY_SECTIONS.map((s) => {
            const progress = toolsTotal.bySection[s.sectionKey]
            return (
              <div key={s.id} className={styles.journeyRow}>
                <span className={styles.journeyNum}>{s.id}</span>
                <div>
                  <span className={styles.journeyName}>{s.title}</span>
                  <span className={styles.journeyNameAr}> {s.titleAr}</span>
                </div>
                <span className={styles.journeyDone}>{progress.done}/{progress.total} done</span>
                <p className={styles.journeyHint}>
                  {progress.pct === 100 ? 'Section complete.' : 'Fill tools in this section — metrics above update from your inputs.'}
                </p>
                <Link to={s.id === '01' ? '/demo/foundation' : s.id === '02' ? '/demo/plan' : s.id === '03' ? '/demo/launch' : s.id === '04' ? '/demo/grow' : '/demo/financials'} className={styles.journeyLink}>View all →</Link>
              </div>
            )
          })}
        </section>
      </main>
    </div>
  )
}
