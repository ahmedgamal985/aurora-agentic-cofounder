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
import styles from './CashFlow.module.css'

const STORAGE_KEY = 'aurora-cash-flow'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const MONTH_LABELS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

interface LineItem {
  id: string
  name: string
  amount: number
}

interface MonthData {
  id: string
  label: string
  inflows: LineItem[]
  outflows: LineItem[]
}

function createItem(id: string, name: string, amount: number): LineItem {
  return { id, name, amount }
}

function createMonth(id: string, label: string, inflows: LineItem[], outflows: LineItem[]): MonthData {
  return { id, label, inflows, outflows }
}

const DEFAULT_MONTHS: MonthData[] = [
  createMonth('m1', 'January', [createItem('i1', 'SaaS Revenue', 12000), createItem('i2', 'Annual Prepay', 1500)], [createItem('o1', 'Salaries', 14000), createItem('o2', 'Cloud', 2500), createItem('o3', 'Office', 1200), createItem('o4', 'Marketing', 1500), createItem('o5', 'Software', 800), createItem('o6', 'Legal', 500)]),
  createMonth('m2', 'February', [createItem('i3', 'SaaS Revenue', 13000), createItem('i4', 'Annual Prepay', 800)], [createItem('o7', 'Salaries', 14000), createItem('o8', 'Cloud', 2500), createItem('o9', 'Office', 1200), createItem('o10', 'Marketing', 1800), createItem('o11', 'Software', 800), createItem('o12', 'Legal', 500)]),
  createMonth('m3', 'March', [createItem('i5', 'SaaS Revenue', 15000)], [createItem('o13', 'Salaries', 20000), createItem('o14', 'Cloud', 3000), createItem('o15', 'Office', 1200), createItem('o16', 'Marketing', 2000), createItem('o17', 'Software', 800)]),
  createMonth('m4', 'April', [createItem('i6', 'SaaS Revenue', 18000)], [createItem('o18', 'Salaries', 22000), createItem('o19', 'Cloud', 3500), createItem('o20', 'Office', 1500), createItem('o21', 'Marketing', 3000), createItem('o22', 'Software', 1000), createItem('o23', 'Legal', 2000)]),
  createMonth('m5', 'May', [createItem('i7', 'SaaS Revenue', 22000), createItem('i8', 'Annual Prepay', 2000)], [createItem('o24', 'Salaries', 24000), createItem('o25', 'Cloud', 4000), createItem('o26', 'Office', 1500), createItem('o27', 'Marketing', 4000), createItem('o28', 'Software', 1000), createItem('o29', 'Legal', 500)]),
  createMonth('m6', 'June', [createItem('i9', 'SaaS Revenue', 28000)], [createItem('o30', 'Salaries', 26000), createItem('o31', 'Cloud', 4500), createItem('o32', 'Office', 1500), createItem('o33', 'Marketing', 4500), createItem('o34', 'Software', 1000), createItem('o35', 'Legal', 500)]),
]

function normalizeMonth(m: unknown): MonthData | null {
  if (!m || typeof m !== 'object') return null
  const o = m as Record<string, unknown>
  const id = typeof o.id === 'string' ? o.id : 'm' + Date.now()
  const label = typeof o.label === 'string' ? o.label : 'Month'
  const inflows = Array.isArray(o.inflows)
    ? (o.inflows as unknown[]).map((i, idx) => {
        const it = i && typeof i === 'object' ? (i as Record<string, unknown>) : {}
        return createItem(String((it.id as string) || 'i' + idx), String(it.name ?? ''), Number(it.amount) || 0)
      })
    : []
  const outflows = Array.isArray(o.outflows)
    ? (o.outflows as unknown[]).map((i, idx) => {
        const it = i && typeof i === 'object' ? (i as Record<string, unknown>) : {}
        return createItem(String((it.id as string) || 'o' + idx), String(it.name ?? ''), Number(it.amount) || 0)
      })
    : []
  return createMonth(id, label, inflows, outflows)
}

function loadStored(): Partial<{
  startingCash: number
  months: MonthData[]
  cashFlowSummary: string
  cashFlowNotes: string
  markedDone: boolean
}> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) {
      const parsed = JSON.parse(s) as Record<string, unknown>
      const out: Partial<{ startingCash: number; months: MonthData[]; cashFlowSummary: string; cashFlowNotes: string; markedDone: boolean }> = {}
      if (typeof parsed.startingCash === 'number') out.startingCash = parsed.startingCash
      if (typeof parsed.cashFlowSummary === 'string') out.cashFlowSummary = parsed.cashFlowSummary
      if (typeof parsed.cashFlowNotes === 'string') out.cashFlowNotes = parsed.cashFlowNotes
      if (parsed.markedDone === true) out.markedDone = true
      if (Array.isArray(parsed.months) && parsed.months.length > 0) {
        const normalized = parsed.months.map(normalizeMonth).filter((m): m is MonthData => m != null)
        if (normalized.length > 0) out.months = normalized
      }
      return out
    }
  } catch (_) {}
  return {}
}

export function CashFlow() {
  const startup = useStartupContext()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [startingCash, setStartingCash] = useState(168000)
  const [months, setMonths] = useState<MonthData[]>(DEFAULT_MONTHS)
  const [cashFlowSummary, setCashFlowSummary] = useState('')
  const [cashFlowNotes, setCashFlowNotes] = useState('')
  const [markedDone, setMarkedDone] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)

  useEffect(() => {
    const stored = loadStored()
    if (stored.startingCash != null) setStartingCash(stored.startingCash)
    if (Array.isArray(stored.months) && stored.months.length > 0) setMonths(stored.months)
    if (stored.cashFlowSummary != null) setCashFlowSummary(stored.cashFlowSummary)
    if (stored.cashFlowNotes != null) setCashFlowNotes(stored.cashFlowNotes)
    if (stored.markedDone === true) setMarkedDone(true)
  }, [])

  const { perMonthNet, cumulative } = useMemo(() => {
    const inflows = (m: MonthData) => Array.isArray(m.inflows) ? m.inflows : []
    const outflows = (m: MonthData) => Array.isArray(m.outflows) ? m.outflows : []
    const nets = months.map((m) => {
      const inTotal = inflows(m).reduce((s, i) => s + (Number(i.amount) || 0), 0)
      const outTotal = outflows(m).reduce((s, o) => s + (Number(o.amount) || 0), 0)
      return inTotal - outTotal
    })
    const cum: number[] = []
    let c = startingCash
    for (let i = 0; i < nets.length; i++) {
      c += nets[i]
      cum.push(c)
    }
    return { perMonthNet: nets, cumulative: cum }
  }, [months, startingCash])

  const allDataComplete = useMemo(() => {
    if (months.length === 0) return false
    return months.some((m) => {
      const inTotal = (m.inflows ?? []).reduce((s, i) => s + (Number(i.amount) || 0), 0)
      const outTotal = (m.outflows ?? []).reduce((s, o) => s + (Number(o.amount) || 0), 0)
      return inTotal > 0 || outTotal > 0
    })
  }, [months])
  const isComplete = markedDone || allDataComplete
  const handleMarkDone = useCallback(() => setMarkedDone(true), [])

  const save = useCallback(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          startingCash,
          months,
          cashFlowSummary,
          cashFlowNotes,
          markedDone,
          completed: isComplete,
        })
      )
    } catch (_) {}
  }, [startingCash, months, cashFlowSummary, cashFlowNotes, markedDone, isComplete])

  useEffect(() => {
    save()
  }, [save])

  const removeMonth = useCallback((monthId: string) => {
    setMonths((prev) => {
      if (prev.length <= 1) return prev
      return prev.filter((m) => m.id !== monthId)
    })
  }, [])

  const addMonth = useCallback(() => {
    setMonths((prev) => {
      const existingLabels = prev.map((m) => m.label)
      const newLabel = MONTH_LABELS.find((l) => !existingLabels.includes(l)) ?? MONTH_LABELS[prev.length % 12]
      const newMonth = createMonth(
        'm' + Date.now(),
        newLabel,
        [createItem('i' + Date.now(), 'Revenue', 0)],
        [createItem('o' + Date.now(), 'Expenses', 0)]
      )
      const newIndex = MONTH_LABELS.indexOf(newLabel)
      const insertAt = prev.findIndex((m) => MONTH_LABELS.indexOf(m.label) > newIndex)
      const insertIdx = insertAt === -1 ? prev.length : insertAt
      return [...prev.slice(0, insertIdx), newMonth, ...prev.slice(insertIdx)]
    })
  }, [])

  const updateInflow = useCallback((monthId: string, itemId: string, field: 'name' | 'amount', value: string | number) => {
    setMonths((prev) =>
      prev.map((m) =>
        m.id !== monthId
          ? m
          : {
              ...m,
              inflows: m.inflows.map((i) =>
                i.id !== itemId ? i : { ...i, [field]: field === 'name' ? value : Number(value) || 0 }
              ),
            }
      )
    )
  }, [])

  const updateOutflow = useCallback((monthId: string, itemId: string, field: 'name' | 'amount', value: string | number) => {
    setMonths((prev) =>
      prev.map((m) =>
        m.id !== monthId
          ? m
          : {
              ...m,
              outflows: m.outflows.map((o) =>
                o.id !== itemId ? o : { ...o, [field]: field === 'name' ? value : Number(value) || 0 }
              ),
            }
      )
    )
  }, [])

  const addInflow = useCallback((monthId: string) => {
    setMonths((prev) =>
      prev.map((m) =>
        m.id !== monthId ? m : { ...m, inflows: [...m.inflows, createItem('i' + Date.now(), '', 0)] }
      )
    )
  }, [])

  const addOutflow = useCallback((monthId: string) => {
    setMonths((prev) =>
      prev.map((m) =>
        m.id !== monthId ? m : { ...m, outflows: [...m.outflows, createItem('o' + Date.now(), '', 0)] }
      )
    )
  }, [])

  const removeInflow = useCallback((monthId: string, itemId: string) => {
    setMonths((prev) =>
      prev.map((m) => (m.id !== monthId ? m : { ...m, inflows: m.inflows.filter((i) => i.id !== itemId) }))
    )
  }, [])

  const removeOutflow = useCallback((monthId: string, itemId: string) => {
    setMonths((prev) =>
      prev.map((m) => (m.id !== monthId ? m : { ...m, outflows: m.outflows.filter((o) => o.id !== itemId) }))
    )
  }, [])

  const handleGenerateAI = useCallback(async () => {
    setAiError(null)
    setAiLoading(true)
    try {
      const payload = {
        startingCash,
        months: months.map((m, i) => {
          const inList = Array.isArray(m.inflows) ? m.inflows : []
          const outList = Array.isArray(m.outflows) ? m.outflows : []
          const inTotal = inList.reduce((s, x) => s + (Number(x.amount) || 0), 0)
          const outTotal = outList.reduce((s, x) => s + (Number(x.amount) || 0), 0)
          return {
            month: m.label,
            totalInflows: inTotal,
            totalOutflows: outTotal,
            net: inTotal - outTotal,
            cumulativeCash: cumulative[i],
          }
        }),
      }
      const sections = await generateFoundationTool(
        'cash-flow',
        startup.toPayload(),
        JSON.stringify(payload)
      )
      const map: Record<string, string> = {}
      sections.forEach((s) => {
        map[s.id] = s.content
      })
      if (map.cashFlowSummary != null) setCashFlowSummary(map.cashFlowSummary)
      if (map.cashFlowNotes != null) setCashFlowNotes(map.cashFlowNotes)
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'AI generation failed')
    } finally {
      setAiLoading(false)
    }
  }, [startingCash, months, cumulative, startup])

  const copySummary = useCallback(() => {
    const last = months[months.length - 1]
    const lastIn = last && Array.isArray(last.inflows) ? last.inflows.reduce((s, i) => s + (Number(i.amount) || 0), 0) : 0
    const lastOut = last && Array.isArray(last.outflows) ? last.outflows.reduce((s, o) => s + (Number(o.amount) || 0), 0) : 0
    const text =
      cashFlowSummary ||
      `${months.length} months tracked. Latest: +$${lastIn.toLocaleString()} in, -$${lastOut.toLocaleString()} out.`
    if (text) navigator.clipboard.writeText(text)
  }, [cashFlowSummary, months])

  const maxNetAbs = useMemo(() => {
    const max = Math.max(...perMonthNet.map((n: number) => Math.abs(n)), 1)
    return max
  }, [perMonthNet])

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
            <span>Cash Flow</span>
          </nav>
          <Link to="/demo/financials" className={styles.backLink} aria-label="Back to Financials">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>💰</span>
            <div>
              <h1 className={styles.pageTitle}>Cash Flow</h1>
              <p className={styles.pageTitleAr}>حركة النقد - الداخل والخارج</p>
              <p className={styles.pageDesc}>Visualize your cash inflows and outflows month by month. All numbers update from your inputs; use AI to generate summary and insights.</p>
            </div>
            <CompletionStatusBadge isComplete={isComplete} onMarkDone={handleMarkDone} />
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.startingCard}>
              <label className={styles.startingLabel}>Starting Cash Balance ($)</label>
              <input type="number" className={styles.startingInput} value={startingCash || ''} onChange={(e) => setStartingCash(Number(e.target.value) || 0)} min={0} step={1000} />
            </div>

            <section className={styles.chartSection}>
              <h3 className={styles.chartTitle}>Monthly Net Cash Flow</h3>
              <div className={styles.chartBars}>
                {months.map((m, i) => {
                  const net = perMonthNet[i]
                  const pct = maxNetAbs > 0 ? (Math.abs(net) / maxNetAbs) * 100 : 0
                  return (
                    <div key={m.id} className={styles.chartCol}>
                      <span className={styles.chartValueAbove} data-negative={net < 0}>
                        {net >= 0 ? '+' : ''}{net.toLocaleString()}
                      </span>
                      <div className={styles.chartBarWrap}>
                        <div className={net < 0 ? styles.chartBarNeg : styles.chartBarPos} style={{ height: `${Math.min(pct, 100)}%` }} />
                      </div>
                      <span className={styles.chartMonth}>{m.label}</span>
                      <span className={styles.chartCumul}>${((cumulative[i] ?? 0) / 1000).toFixed(1)}K</span>
                    </div>
                  )
                })}
              </div>
            </section>

            <div className={styles.monthsList}>
              {months.map((m) => {
                const inList = Array.isArray(m.inflows) ? m.inflows : []
                const outList = Array.isArray(m.outflows) ? m.outflows : []
                const inTotal = inList.reduce((s, i) => s + (Number(i.amount) || 0), 0)
                const outTotal = outList.reduce((s, o) => s + (Number(o.amount) || 0), 0)
                const net = inTotal - outTotal
                return (
                  <div key={m.id} className={styles.monthCard}>
                    <div className={styles.monthCardHeader}>
                      <h4 className={styles.monthName}>{m.label}</h4>
                      <div className={styles.monthCardHeaderRight}>
                        <span className={styles.monthNet} data-negative={net < 0}>
                          Net: ${net >= 0 ? '+' : ''}{net.toLocaleString()}
                        </span>
                        {months.length > 1 && (
                          <button type="button" className={styles.deleteMonthBtn} onClick={() => removeMonth(m.id)} title="Delete this month" aria-label={`Delete ${m.label}`}>Delete month</button>
                        )}
                      </div>
                    </div>
                    <div className={styles.flowsRow}>
                      <div className={styles.inflowsCard}>
                        <div className={styles.flowsCardTitle}>↑ Inflows: ${inTotal.toLocaleString()}</div>
                        <ul className={styles.flowsList}>
                          {inList.map((i) => (
                            <li key={i.id} className={styles.flowsItem}>
                              <input type="text" className={styles.flowName} value={i.name} onChange={(e) => updateInflow(m.id, i.id, 'name', e.target.value)} placeholder="Name" />
                              <input type="number" className={styles.flowAmount} value={i.amount || ''} onChange={(e) => updateInflow(m.id, i.id, 'amount', e.target.value)} min={0} step={100} />
                              <button type="button" className={styles.flowRemove} onClick={() => removeInflow(m.id, i.id)} aria-label="Remove">×</button>
                            </li>
                          ))}
                        </ul>
                        <button type="button" className={styles.addInflow} onClick={() => addInflow(m.id)}>+ inflow</button>
                      </div>
                      <div className={styles.outflowsCard}>
                        <div className={styles.flowsCardTitleOut}>↓ Outflows: ${outTotal.toLocaleString()}</div>
                        <ul className={styles.flowsList}>
                          {outList.map((o) => (
                            <li key={o.id} className={styles.flowsItem}>
                              <input type="text" className={styles.flowName} value={o.name} onChange={(e) => updateOutflow(m.id, o.id, 'name', e.target.value)} placeholder="Name" />
                              <input type="number" className={styles.flowAmount} value={o.amount || ''} onChange={(e) => updateOutflow(m.id, o.id, 'amount', e.target.value)} min={0} step={100} />
                              <button type="button" className={styles.flowRemove} onClick={() => removeOutflow(m.id, o.id)} aria-label="Remove">×</button>
                            </li>
                          ))}
                        </ul>
                        <button type="button" className={styles.addOutflow} onClick={() => addOutflow(m.id)}>+ outflow</button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
            <button type="button" className={styles.addMonthBtn} onClick={addMonth}>+ Add Month</button>

            {cashFlowNotes && (
              <section className={styles.notesSection}>
                <h3 className={styles.notesTitle}>Notes</h3>
                <p className={styles.notesText}>{cashFlowNotes}</p>
              </section>
            )}

            <div className={styles.autoOutput}>
              <div className={styles.autoOutputHeader}>
                <h3 className={styles.autoOutputTitle}>✦ Auto-generated Output</h3>
                <p className={styles.autoOutputTitleAr}>Cash Flow · التدفق النقدي</p>
              </div>
              <div className={styles.summaryBox}>
                <p className={styles.summaryText}>
                  {cashFlowSummary || (() => {
                  const last = months[months.length - 1]
                  if (!last) return 'Add months and amounts, then generate with AI.'
                  const inList = Array.isArray(last.inflows) ? last.inflows : []
                  const outList = Array.isArray(last.outflows) ? last.outflows : []
                  const lin = inList.reduce((s, i) => s + (Number(i.amount) || 0), 0)
                  const lout = outList.reduce((s, o) => s + (Number(o.amount) || 0), 0)
                  return `${months.length} months tracked. Latest: +$${lin.toLocaleString()} in, -$${lout.toLocaleString()} out.`
                })()}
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
              <p className={styles.guideText}>Cash Flow tracks money IN vs money OUT each month. Unlike P&L, cash flow shows the actual timing of when cash moves — critical for survival.</p>
              <p className={styles.guideTextAr}>التدفق النقدي يتتبع المال الداخل مقابل الخارج كل شهر.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Enter monthly inflows (revenue, investment, grants)</li>
                <li>Enter monthly outflows (expenses, salaries, one-time costs)</li>
                <li>Review net cash flow per month</li>
                <li>Track cumulative cash position</li>
              </ol>
            </div>
            <div className={styles.exampleBlock}>
              <h4 className={styles.exampleTitle}>EXAMPLE</h4>
              <pre className={styles.examplePre}>{`{"startingCash":168000,"months":[
  {"month":"Jan","inflows":[{"name":"Revenue","amount":12000}],"outflows":[{"name":"Ops","amount":20000}]}
]}`}</pre>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Cash flow is king — profitable companies go bankrupt because of cash flow timing. Track when money actually hits your account, not when it&apos;s invoiced.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>Pre-filled sample data. Change any value to see net and cumulative update instantly. Use Generate with AI for summary and notes.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
