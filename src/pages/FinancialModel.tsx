import { useState, useMemo, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { CompletionStatusBadge } from '../components/CompletionStatusBadge'
import layoutStyles from './CommandCenter.module.css'
import styles from './FinancialModel.module.css'

const STORAGE_KEY = 'aurora-financial-model'
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

interface FixedCostRow {
  id: string
  name: string
  amount: number
}

const DEFAULT_FIXED_COSTS: FixedCostRow[] = [
  { id: 'c1', name: 'Salaries', amount: 14000 },
  { id: 'c2', name: 'Cloud (AWS)', amount: 3000 },
  { id: 'c3', name: 'Marketing', amount: 3000 },
  { id: 'c4', name: 'Office + Admin', amount: 1000 },
]

function loadStored(): Partial<{
  startingRevenue: number
  growthRatePercent: number
  startingCash: number
  fundingAmount: number
  fundingMonth: number
  fixedCosts: FixedCostRow[]
  markedDone: boolean
}> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

function tryLoadFromRunway(): Partial<{ startingRevenue: number; growthRatePercent: number; startingCash: number; fixedCosts: FixedCostRow[] }> {
  try {
    const s = localStorage.getItem('aurora-runway-calculator')
    if (!s) return {}
    const data = JSON.parse(s) as Record<string, unknown>
    const fixedCosts: FixedCostRow[] = Array.isArray(data.expenses)
      ? (data.expenses as Array<{ id?: string; name?: string; amount?: number }>).map((e, i) => ({
          id: e.id ?? 'c' + (i + 1),
          name: String(e.name ?? ''),
          amount: Number(e.amount) || 0,
        }))
      : []
    return {
      startingRevenue: typeof data.monthlyRevenue === 'number' ? data.monthlyRevenue : undefined,
      growthRatePercent: typeof data.revenueGrowthRate === 'number' ? data.revenueGrowthRate : undefined,
      startingCash: typeof data.cashBalance === 'number' ? data.cashBalance : undefined,
      fixedCosts: fixedCosts.length > 0 ? fixedCosts : undefined,
    }
  } catch (_) {}
  return {}
}

function formatCurrency(n: number): string {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`
  return `$${Math.round(n).toLocaleString()}`
}

export function FinancialModel() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [startingRevenue, setStartingRevenue] = useState(12000)
  const [growthRatePercent, setGrowthRatePercent] = useState(12)
  const [startingCash, setStartingCash] = useState(168000)
  const [fundingAmount, setFundingAmount] = useState(500000)
  const [fundingMonth, setFundingMonth] = useState(3)
  const [fixedCosts, setFixedCosts] = useState<FixedCostRow[]>(DEFAULT_FIXED_COSTS)
  const [markedDone, setMarkedDone] = useState(false)
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null)
  const [hoveredCashMonth, setHoveredCashMonth] = useState<number | null>(null)

  useEffect(() => {
    const stored = loadStored()
    const fromRunway = tryLoadFromRunway()
    if (stored.startingRevenue != null) setStartingRevenue(stored.startingRevenue)
    else if (fromRunway.startingRevenue != null) setStartingRevenue(fromRunway.startingRevenue)
    if (stored.growthRatePercent != null) setGrowthRatePercent(stored.growthRatePercent)
    else if (fromRunway.growthRatePercent != null) setGrowthRatePercent(fromRunway.growthRatePercent)
    if (stored.startingCash != null) setStartingCash(stored.startingCash)
    else if (fromRunway.startingCash != null) setStartingCash(fromRunway.startingCash)
    if (stored.fundingAmount != null) setFundingAmount(stored.fundingAmount)
    if (stored.fundingMonth != null) setFundingMonth(stored.fundingMonth)
    if (Array.isArray(stored.fixedCosts) && stored.fixedCosts.length > 0) setFixedCosts(stored.fixedCosts)
    else if (Array.isArray(fromRunway.fixedCosts) && fromRunway.fixedCosts.length > 0) setFixedCosts(fromRunway.fixedCosts)
    if (stored.markedDone === true) setMarkedDone(true)
  }, [])

  const totalFixedCosts = useMemo(() => fixedCosts.reduce((s, c) => s + (Number(c.amount) || 0), 0), [fixedCosts])

  const {
    monthlyRevenue,
    monthlyCosts,
    cashBalance,
    year1Revenue,
    year1NetPandL,
    endingCash,
    breakEvenMonth,
  } = useMemo(() => {
    const rev: number[] = []
    const growth = 1 + (growthRatePercent || 0) / 100
    for (let m = 1; m <= 12; m++) {
      rev.push((startingRevenue || 0) * Math.pow(growth, m - 1))
    }
    const cost = totalFixedCosts
    const net: number[] = rev.map((r) => r - cost)
    const cash: number[] = [startingCash || 0]
    for (let m = 1; m <= 12; m++) {
      const add = m === fundingMonth ? (fundingAmount || 0) : 0
      cash.push(cash[cash.length - 1] + net[m - 1] + add)
    }
    const y1Rev = rev.reduce((a, b) => a + b, 0)
    const y1Net = net.reduce((a, b) => a + b, 0)
    let beMonth: number | null = null
    for (let m = 0; m < 12; m++) {
      if (rev[m] >= cost) {
        beMonth = m + 1
        break
      }
    }
    return {
      monthlyRevenue: rev,
      monthlyCosts: Array(12).fill(cost),
      cashBalance: cash,
      year1Revenue: y1Rev,
      year1NetPandL: y1Net,
      endingCash: cash[12],
      breakEvenMonth: beMonth,
    }
  }, [startingRevenue, growthRatePercent, startingCash, fundingAmount, fundingMonth, totalFixedCosts])

  const allDataComplete = (startingRevenue || 0) > 0 && totalFixedCosts > 0
  const isComplete = markedDone || allDataComplete
  const handleMarkDone = useCallback(() => setMarkedDone(true), [])

  const save = useCallback(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          startingRevenue,
          growthRatePercent,
          startingCash,
          fundingAmount,
          fundingMonth,
          fixedCosts,
          markedDone,
          completed: isComplete,
        })
      )
    } catch (_) {}
  }, [startingRevenue, growthRatePercent, startingCash, fundingAmount, fundingMonth, fixedCosts, markedDone, isComplete])

  useEffect(() => {
    save()
  }, [save])

  const maxBar = useMemo(() => Math.max(...monthlyRevenue, ...monthlyCosts, 1), [monthlyRevenue, monthlyCosts])
  const maxCash = useMemo(() => Math.max(...cashBalance, 1), [cashBalance])

  const addCost = useCallback(() => {
    setFixedCosts((prev) => [...prev, { id: 'c' + Date.now(), name: '', amount: 0 }])
  }, [])

  const updateCost = useCallback((id: string, field: 'name' | 'amount', value: string | number) => {
    setFixedCosts((prev) =>
      prev.map((c) => (c.id !== id ? c : { ...c, [field]: field === 'amount' ? Number(value) || 0 : value }))
    )
  }, [])

  const removeCost = useCallback((id: string) => {
    setFixedCosts((prev) => prev.filter((c) => c.id !== id))
  }, [])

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
            <Link to="/demo/financials" className={layoutStyles.navItemActive} onClick={() => setSidebarOpen(false)}>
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
            <Link to="/demo/financials" className={styles.breadcrumbLink}>Financials</Link>
            <span className={styles.breadcrumbSep}>/</span>
            <span>Financial Model</span>
          </nav>
          <Link to="/demo/financials" className={styles.backLink} aria-label="Back to Financials">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📊</span>
            <div>
              <h1 className={styles.pageTitle}>Financial Model</h1>
              <p className={styles.pageTitleAr}>النموذج المالي</p>
              <p className={styles.pageDesc}>Real-time projections from your assumptions — no spreadsheet needed.</p>
            </div>
          </div>
          <CompletionStatusBadge isComplete={isComplete} onMarkDone={handleMarkDone} />
        </header>

        <div className={styles.assumptionsCard}>
          <h3 className={styles.assumptionsTitle}>Assumptions</h3>
          <p className={styles.assumptionsTitleAr}>الافتراضات</p>
          <div className={styles.assumptionsGrid}>
            <div className={styles.assumptionRow}>
              <label>Starting Revenue ($/mo)</label>
              <input type="number" min={0} step={1000} value={startingRevenue || ''} onChange={(e) => setStartingRevenue(Number(e.target.value) || 0)} />
            </div>
            <div className={styles.assumptionRow}>
              <label>Growth Rate (%/mo)</label>
              <input type="number" min={0} step={0.5} value={growthRatePercent || ''} onChange={(e) => setGrowthRatePercent(Number(e.target.value) || 0)} />
            </div>
            <div className={styles.assumptionRow}>
              <label>Starting Cash ($)</label>
              <input type="number" min={0} step={10000} value={startingCash || ''} onChange={(e) => setStartingCash(Number(e.target.value) || 0)} />
            </div>
            <div className={styles.assumptionRow}>
              <label>Funding ($)</label>
              <input type="number" min={0} step={50000} value={fundingAmount || ''} onChange={(e) => setFundingAmount(Number(e.target.value) || 0)} />
            </div>
            <div className={styles.assumptionRow}>
              <label>Funding in Month</label>
              <select value={fundingMonth} onChange={(e) => setFundingMonth(Number(e.target.value))}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => (
                  <option key={m} value={m}>M{m} {MONTH_NAMES[m - 1]}</option>
                ))}
              </select>
            </div>
          </div>
          <div className={styles.fixedCostsSection}>
            <h4 className={styles.fixedCostsTitle}>Fixed Costs (monthly)</h4>
            <ul className={styles.fixedCostsList}>
              {fixedCosts.map((c) => (
                <li key={c.id} className={styles.fixedCostItem}>
                  <input type="text" className={styles.costName} value={c.name} onChange={(e) => updateCost(c.id, 'name', e.target.value)} placeholder="Name" />
                  <input type="number" className={styles.costAmount} min={0} step={100} value={c.amount || ''} onChange={(e) => updateCost(c.id, 'amount', e.target.value)} />
                  <button type="button" className={styles.costRemove} onClick={() => removeCost(c.id)} aria-label="Remove">×</button>
                </li>
              ))}
            </ul>
            <button type="button" className={styles.addCostBtn} onClick={addCost}>+ Add cost</button>
          </div>
        </div>

        <div className={styles.summaryRow}>
          <div className={styles.summaryCard}>
            <span className={styles.summaryIcon} aria-hidden>📈</span>
            <div>
              <div className={styles.summaryLabel}>Year 1 Revenue</div>
              <div className={styles.summaryValue}>{formatCurrency(year1Revenue)}</div>
              <div className={styles.summarySub}>{growthRatePercent}% monthly growth</div>
            </div>
          </div>
          <div className={styles.summaryCard}>
            <span className={styles.summaryIcon} aria-hidden>💰</span>
            <div>
              <div className={styles.summaryLabel}>Year 1 Net P&L</div>
              <div className={styles.summaryValue} data-negative={year1NetPandL < 0}>{formatCurrency(year1NetPandL)}</div>
            </div>
          </div>
          <div className={styles.summaryCard}>
            <span className={styles.summaryIcon} aria-hidden>💵</span>
            <div>
              <div className={styles.summaryLabel}>Ending Cash</div>
              <div className={styles.summaryValue}>{formatCurrency(endingCash)}</div>
              <div className={styles.summarySub}>After 12 months</div>
            </div>
          </div>
          <div className={styles.summaryCard}>
            <span className={styles.summaryIcon} aria-hidden>🎯</span>
            <div>
              <div className={styles.summaryLabel}>Break-even</div>
              <div className={styles.summaryValue}>{breakEvenMonth != null ? `Month ${breakEvenMonth}` : '—'}</div>
            </div>
          </div>
        </div>

        <div className={styles.legend}>
          <span className={styles.legendItem}><span className={styles.legendDot} data-color="green" /> Revenue</span>
          <span className={styles.legendItem}><span className={styles.legendDot} data-color="red" /> Total Costs</span>
        </div>

        <section className={styles.chartSection}>
          <h3 className={styles.chartTitle}>REVENUE VS COSTS (12-MONTH)</h3>
          <div className={styles.barChart}>
            <div className={styles.barChartY}>
              {[0, 0.25, 0.5, 0.75, 1].map((p) => (
                <div key={p} className={styles.barChartYTick}>{formatCurrency(maxBar * p)}</div>
              ))}
            </div>
            <div className={styles.barChartBars}>
              {monthlyRevenue.map((rev, i) => (
                <div
                  key={i}
                  className={styles.barChartGroup}
                  onMouseEnter={() => setHoveredMonth(i)}
                  onMouseLeave={() => setHoveredMonth(null)}
                  data-hover={hoveredMonth === i}
                >
                  <div className={styles.barPair}>
                    <div className={styles.barRev} style={{ height: `${(rev / maxBar) * 100}%` }} title={`Revenue: ${formatCurrency(rev)}`} />
                    <div className={styles.barCost} style={{ height: `${(monthlyCosts[i] / maxBar) * 100}%` }} title={`Total Costs: ${formatCurrency(monthlyCosts[i])}`} />
                  </div>
                  <div className={styles.barLabel}>M{i + 1} {MONTH_NAMES[i]}</div>
                  {hoveredMonth === i && (
                    <div className={styles.tooltip}>
                      <div>M{i + 1} {MONTH_NAMES[i]}</div>
                      <div className={styles.tooltipRev}>Revenue: {formatCurrency(rev)}</div>
                      <div className={styles.tooltipCost}>Total Costs: {formatCurrency(monthlyCosts[i])}</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.chartSection}>
          <h3 className={styles.chartTitle}>CASH BALANCE TRAJECTORY</h3>
          <div className={styles.cashChart}>
            <div className={styles.cashChartY}>
              {[0, 0.25, 0.5, 0.75, 1].map((p) => (
                <div key={p} className={styles.cashChartYTick}>{formatCurrency(maxCash * p)}</div>
              ))}
            </div>
            <div className={styles.cashChartAreaWrap}>
              <svg className={styles.cashChartSvg} viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="cashGrad" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0%" stopColor="rgba(22, 163, 74, 0.25)" />
                    <stop offset="100%" stopColor="rgba(22, 163, 74, 0.02)" />
                  </linearGradient>
                </defs>
                {(() => {
                  const curve = cashBalance.slice(1).map((val, i) => `${(i / 11) * 100},${100 - (val / maxCash) * 100}`).join(' ')
                  const areaPoints = `0,100 ${curve} 100,100`
                  return <polygon fill="url(#cashGrad)" points={areaPoints} />
                })()}
                <polyline
                  fill="none"
                  stroke="#16a34a"
                  strokeWidth="0.5"
                  points={cashBalance.slice(1).map((val, i) => `${(i / 11) * 100},${100 - (val / maxCash) * 100}`).join(' ')}
                />
              </svg>
            </div>
            <div className={styles.cashChartX}>
              {MONTH_NAMES.map((name, i) => (
                <div
                  key={i}
                  className={styles.cashChartXTick}
                  onMouseEnter={() => setHoveredCashMonth(i + 1)}
                  onMouseLeave={() => setHoveredCashMonth(null)}
                  data-hover={hoveredCashMonth === i + 1}
                >
                  M{i + 1} {name}
                </div>
              ))}
            </div>
            {hoveredCashMonth != null && (
              <div className={styles.cashTooltip}>
                M{hoveredCashMonth} {MONTH_NAMES[hoveredCashMonth - 1]} — Cash Balance: {formatCurrency(cashBalance[hoveredCashMonth])}
              </div>
            )}
          </div>
        </section>

        <div className={styles.assumptionsReadOnly}>
          <h4 className={styles.assumptionsReadOnlyTitle}>ASSUMPTIONS (READ-ONLY)</h4>
          <p>Starting Revenue: {formatCurrency(startingRevenue)}/mo · Growth: {growthRatePercent}%/mo · Starting Cash: {formatCurrency(startingCash)} · Funding: {formatCurrency(fundingAmount)} (Month {fundingMonth})</p>
          <p>Fixed Costs: {fixedCosts.map((c) => `${c.name}: ${formatCurrency(c.amount)}`).join(', ')}</p>
        </div>
      </main>
    </div>
  )
}
