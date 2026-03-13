import { useState, useMemo, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { CompletionStatusBadge } from '../components/CompletionStatusBadge'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import layoutStyles from './CommandCenter.module.css'
import styles from './RunwayCalculator.module.css'

const STORAGE_KEY = 'aurora-runway-calculator'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const DEFAULT_EXPENSES = [
  { id: 'e1', name: 'Salaries', amount: 14000 },
  { id: 'e2', name: 'Infrastructure', amount: 2500 },
  { id: 'e3', name: 'Office', amount: 1200 },
  { id: 'e4', name: 'Marketing', amount: 1500 },
  { id: 'e5', name: 'Software', amount: 800 },
  { id: 'e6', name: 'Legal', amount: 500 },
]

interface ExpenseRow {
  id: string
  name: string
  amount: number
}

function loadStored(): Partial<{
  cashBalance: number
  monthlyRevenue: number
  revenueGrowthRate: number
  expenses: ExpenseRow[]
  assumptions: string
  contingencyPlan: string
  runwaySummary: string
  markedDone: boolean
}> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

export function RunwayCalculator() {
  const startup = useStartupContext()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [cashBalance, setCashBalance] = useState(168000)
  const [monthlyRevenue, setMonthlyRevenue] = useState(12000)
  const [revenueGrowthRate, setRevenueGrowthRate] = useState(15)
  const [expenses, setExpenses] = useState<ExpenseRow[]>(DEFAULT_EXPENSES)
  const [assumptions, setAssumptions] = useState('')
  const [contingencyPlan, setContingencyPlan] = useState('')
  const [runwaySummary, setRunwaySummary] = useState('')
  const [markedDone, setMarkedDone] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)

  useEffect(() => {
    const stored = loadStored()
    if (stored.cashBalance != null) setCashBalance(stored.cashBalance)
    if (stored.monthlyRevenue != null) setMonthlyRevenue(stored.monthlyRevenue)
    if (stored.revenueGrowthRate != null) setRevenueGrowthRate(stored.revenueGrowthRate)
    if (Array.isArray(stored.expenses) && stored.expenses.length > 0) setExpenses(stored.expenses)
    if (stored.assumptions != null) setAssumptions(stored.assumptions)
    if (stored.contingencyPlan != null) setContingencyPlan(stored.contingencyPlan)
    if (stored.runwaySummary != null) setRunwaySummary(stored.runwaySummary)
    if (stored.markedDone === true) setMarkedDone(true)
  }, [])

  const totalExpenses = useMemo(() => expenses.reduce((s, e) => s + (Number(e.amount) || 0), 0), [expenses])
  const netBurn = useMemo(() => totalExpenses - monthlyRevenue, [totalExpenses, monthlyRevenue])
  const runwayMonths = useMemo(() => {
    if (netBurn <= 0) return null
    return cashBalance / netBurn
  }, [cashBalance, netBurn])

  const allDataComplete = cashBalance > 0 && totalExpenses > 0
  const isComplete = markedDone || allDataComplete
  const handleMarkDone = useCallback(() => {
    setMarkedDone(true)
  }, [])

  const expenseBreakdown = useMemo(() => {
    if (totalExpenses <= 0) return []
    return expenses
      .filter((e) => Number(e.amount) > 0)
      .map((e) => ({
        name: e.name || 'Other',
        amount: Number(e.amount) || 0,
        pct: Math.round(((Number(e.amount) || 0) / totalExpenses) * 100),
      }))
  }, [expenses, totalExpenses])

  const save = useCallback(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          cashBalance,
          monthlyRevenue,
          revenueGrowthRate,
          expenses,
          assumptions,
          contingencyPlan,
          runwaySummary,
          markedDone,
          completed: isComplete,
        })
      )
    } catch (_) {}
  }, [cashBalance, monthlyRevenue, revenueGrowthRate, expenses, assumptions, contingencyPlan, runwaySummary, markedDone, isComplete])

  useEffect(() => {
    save()
  }, [save])

  const addExpense = useCallback(() => {
    setExpenses((prev) => [...prev, { id: 'e' + Date.now(), name: '', amount: 0 }])
  }, [])

  const updateExpense = useCallback((id: string, field: 'name' | 'amount', value: string | number) => {
    setExpenses((prev) =>
      prev.map((e) => (e.id === id ? { ...e, [field]: field === 'amount' ? Number(value) || 0 : value } : e))
    )
  }, [])

  const removeExpense = useCallback((id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id))
  }, [])

  const handleGenerateAI = useCallback(async () => {
    setAiError(null)
    setAiLoading(true)
    try {
      const payload = {
        cashBalance,
        monthlyRevenue,
        revenueGrowthRate,
        expenses: expenses.map((e) => ({ name: e.name, amount: e.amount })),
        totalExpenses,
        netBurn,
        runwayMonths: runwayMonths ?? 0,
      }
      const sections = await generateFoundationTool(
        'runway-calculator',
        startup.toPayload(),
        JSON.stringify(payload)
      )
      const map: Record<string, string> = {}
      sections.forEach((s) => {
        map[s.id] = s.content
      })
      if (map.assumptions != null) setAssumptions(map.assumptions)
      if (map.contingencyPlan != null) setContingencyPlan(map.contingencyPlan)
      if (map.runwaySummary != null) setRunwaySummary(map.runwaySummary)
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'AI generation failed')
    } finally {
      setAiLoading(false)
    }
  }, [cashBalance, monthlyRevenue, revenueGrowthRate, expenses, totalExpenses, netBurn, runwayMonths, startup])

  const copySummary = useCallback(() => {
    const text = runwaySummary || (runwayMonths != null ? `${Math.round(runwayMonths * 10) / 10} months. Cash: $${cashBalance.toLocaleString()}. Net burn: $${netBurn.toLocaleString()}/mo.` : '')
    if (text) navigator.clipboard.writeText(text)
  }, [runwaySummary, runwayMonths, cashBalance, netBurn])

  const displayRunway = runwayMonths == null ? '∞' : netBurn <= 0 ? '∞' : (Math.round(runwayMonths * 10) / 10).toFixed(1)
  const displayRunwayLabel = netBurn <= 0 ? 'No burn (revenue ≥ expenses)' : 'months at current burn'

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
            <span>Runway Calculator</span>
          </nav>
          <Link to="/demo/financials" className={styles.backLink} aria-label="Back to Financials">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>⏳</span>
            <div>
              <h1 className={styles.pageTitle}>Runway Calculator</h1>
              <p className={styles.pageTitleAr}>حاسبة الـ Runway</p>
              <p className={styles.pageDesc}>Calculate how many months your cash will last with interactive scenarios. All numbers update from your inputs; use AI to generate assumptions and contingency plan.</p>
            </div>
            <CompletionStatusBadge isComplete={isComplete} onMarkDone={handleMarkDone} />
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.runwayHero}>
              <div className={styles.runwayLabel}>YOUR RUNWAY</div>
              <div className={styles.runwayValue}>{displayRunway}</div>
              <div className={styles.runwaySuffix}>{displayRunwayLabel}</div>
            </div>
            <div className={styles.metricsRow}>
              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Cash Balance</div>
                <div className={styles.metricValue}>${cashBalance.toLocaleString()}</div>
              </div>
              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Monthly Revenue</div>
                <div className={styles.metricValueGreen}>${monthlyRevenue.toLocaleString()}</div>
              </div>
              <div className={styles.metricCard}>
                <div className={styles.metricLabel}>Net Burn</div>
                <div className={netBurn > 0 ? styles.metricValueRed : styles.metricValueGreen}>
                  {netBurn >= 0 ? '-' : ''}${Math.abs(netBurn).toLocaleString()}/mo
                </div>
              </div>
            </div>

            <section className={styles.inputSection}>
              <h3 className={styles.sectionTitle}>Inputs</h3>
              <div className={styles.primaryInputs}>
                <label className={styles.inputGroup}>
                  <span className={styles.inputLabel}>Cash Balance ($)</span>
                  <input type="number" className={styles.input} value={cashBalance || ''} onChange={(e) => setCashBalance(Number(e.target.value) || 0)} min={0} step={1000} />
                </label>
                <label className={styles.inputGroup}>
                  <span className={styles.inputLabel}>Monthly Revenue ($)</span>
                  <input type="number" className={styles.input} value={monthlyRevenue || ''} onChange={(e) => setMonthlyRevenue(Number(e.target.value) || 0)} min={0} step={100} />
                </label>
                <label className={styles.inputGroup}>
                  <span className={styles.inputLabel}>Revenue Growth Rate (%/month)</span>
                  <input type="number" className={styles.input} value={revenueGrowthRate || ''} onChange={(e) => setRevenueGrowthRate(Number(e.target.value) || 0)} min={0} max={100} step={0.5} />
                </label>
              </div>
            </section>

            <section className={styles.expenseSection}>
              <div className={styles.expenseHeader}>
                <h3 className={styles.sectionTitle}>Monthly Expenses</h3>
                <span className={styles.expenseTotal}>Total: ${totalExpenses.toLocaleString()}/mo</span>
              </div>
              <ul className={styles.expenseList}>
                {expenses.map((e) => (
                  <li key={e.id} className={styles.expenseRow}>
                    <input type="text" className={styles.expenseName} value={e.name} onChange={(ev) => updateExpense(e.id, 'name', ev.target.value)} placeholder="Category" />
                    <input type="number" className={styles.expenseAmount} value={e.amount || ''} onChange={(ev) => updateExpense(e.id, 'amount', ev.target.value)} min={0} step={100} />
                    <button type="button" className={styles.removeBtn} onClick={() => removeExpense(e.id)} aria-label="Remove">×</button>
                  </li>
                ))}
              </ul>
              <button type="button" className={styles.addExpenseBtn} onClick={addExpense}>+ Add Expense</button>
            </section>

            {expenseBreakdown.length > 0 && (
              <section className={styles.breakdownSection}>
                <h3 className={styles.sectionTitle}>Expense Breakdown</h3>
                <div className={styles.breakdownBar}>
                  {expenseBreakdown.map((item, i) => (
                    <div key={item.name + i} className={styles.breakdownSegment} style={{ width: `${item.pct}%` }} title={`${item.name} ${item.pct}%`} />
                  ))}
                </div>
                <div className={styles.breakdownLegend}>
                  {expenseBreakdown.map((item, i) => (
                    <span key={item.name + i} className={styles.legendItem}>{item.name} ({item.pct}%)</span>
                  ))}
                </div>
              </section>
            )}

            <section className={styles.textSection}>
              <h3 className={styles.sectionTitle}>Key Assumptions</h3>
              <p className={styles.sectionHint}>What assumptions drive your burn rate?</p>
              <textarea className={styles.textArea} value={assumptions} onChange={(e) => setAssumptions(e.target.value)} placeholder="e.g. Solo founder until $10K MRR. No paid ads until proven organic." rows={3} />
            </section>
            <section className={styles.textSection}>
              <h3 className={styles.sectionTitle}>Contingency Plan</h3>
              <p className={styles.sectionHint}>What if runway drops below 6 months?</p>
              <textarea className={styles.textArea} value={contingencyPlan} onChange={(e) => setContingencyPlan(e.target.value)} placeholder="e.g. Freeze non-essential spending, accelerate monetization, start fundraising." rows={3} />
            </section>

            <div className={styles.autoOutput}>
              <div className={styles.autoOutputHeader}>
                <h3 className={styles.autoOutputTitle}>✦ Auto-generated Output</h3>
                <p className={styles.autoOutputTitleAr}>Runway · عمر النقد</p>
              </div>
              <div className={styles.summaryBox}>
                <p className={styles.summaryText}>
                  {runwaySummary || (runwayMonths != null && netBurn > 0 ? `${(Math.round(runwayMonths * 10) / 10).toFixed(1)} months. Cash: $${cashBalance.toLocaleString()}. Net burn: $${netBurn.toLocaleString()}/mo.` : 'Enter inputs and run Generate with AI for a summary.')}
                </p>
                <div className={styles.summaryActions}>
                  <button type="button" className={styles.copyBtn} onClick={copySummary}>Copy</button>
                  <button type="button" className={styles.generateBtn} onClick={handleGenerateAI} disabled={aiLoading}>
                    {aiLoading ? 'Generating…' : 'Generate with AI ✦'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Runway = how many months until you run out of cash. This calculator lets you model scenarios: what happens if you hire, if revenue grows faster, or if you cut costs? Numbers update 100% from your inputs.</p>
              <p className={styles.guideTextAr}>عمر النقد = كم شهراً حتى نفاد المال.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Enter current cash balance</li>
                <li>Add monthly revenue</li>
                <li>Add all monthly expenses</li>
                <li>Review your runway months</li>
                <li>Model best/worst scenarios</li>
                <li>Use &quot;Generate with AI&quot; for assumptions and contingency plan</li>
              </ol>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Always calculate runway with ZERO revenue growth — that&apos;s your worst case. If you can survive 18+ months with no growth, you have real safety.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>Pre-filled sample data. Change any input to see runway and metrics update instantly. Use Generate with AI to get assumptions and contingency text.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
