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
import styles from './BudgetTracker.module.css'

const STORAGE_KEY = 'aurora-budget-tracker'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const DEFAULT_CATEGORIES = [
  { id: 'c1', name: 'Salaries', budget: 14000, actual: 14000 },
  { id: 'c2', name: 'Cloud Infrastructure', budget: 2500, actual: 2800 },
  { id: 'c3', name: 'AI API', budget: 1800, actual: 2400 },
  { id: 'c4', name: 'Marketing', budget: 1500, actual: 1200 },
  { id: 'c5', name: 'Office', budget: 1200, actual: 1200 },
  { id: 'c6', name: 'Software', budget: 800, actual: 750 },
  { id: 'c7', name: 'Legal', budget: 500, actual: 500 },
]

interface CategoryRow {
  id: string
  name: string
  budget: number
  actual: number
}

function formatMonthLabel(year: number, monthIndex: number): string {
  return `${MONTHS[monthIndex]} ${year}`
}

function loadStored(): Partial<{
  year: number
  monthIndex: number
  categories: CategoryRow[]
  monthlyNotes: string
  budgetSummary: string
  budgetNotes: string
  markedDone: boolean
}> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

export function BudgetTracker() {
  const startup = useStartupContext()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [year, setYear] = useState(2026)
  const [monthIndex, setMonthIndex] = useState(1)
  const [categories, setCategories] = useState<CategoryRow[]>(DEFAULT_CATEGORIES)
  const [monthlyNotes, setMonthlyNotes] = useState('')
  const [budgetSummary, setBudgetSummary] = useState('')
  const [budgetNotes, setBudgetNotes] = useState('')
  const [markedDone, setMarkedDone] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)

  useEffect(() => {
    const stored = loadStored()
    if (stored.year != null) setYear(stored.year)
    if (stored.monthIndex != null) setMonthIndex(stored.monthIndex)
    if (Array.isArray(stored.categories) && stored.categories.length > 0) setCategories(stored.categories)
    if (stored.monthlyNotes != null) setMonthlyNotes(stored.monthlyNotes)
    if (stored.budgetSummary != null) setBudgetSummary(stored.budgetSummary)
    if (stored.budgetNotes != null) setBudgetNotes(stored.budgetNotes)
    if (stored.markedDone === true) setMarkedDone(true)
  }, [])

  const totalBudget = useMemo(() => categories.reduce((s, c) => s + (Number(c.budget) || 0), 0), [categories])
  const totalActual = useMemo(() => categories.reduce((s, c) => s + (Number(c.actual) || 0), 0), [categories])
  const totalVariance = useMemo(() => totalBudget - totalActual, [totalBudget, totalActual])

  const allDataComplete = categories.length > 0 && totalBudget > 0
  const isComplete = markedDone || allDataComplete
  const handleMarkDone = useCallback(() => setMarkedDone(true), [])

  const save = useCallback(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          year,
          monthIndex,
          categories,
          monthlyNotes,
          budgetSummary,
          budgetNotes,
          markedDone,
          completed: isComplete,
        })
      )
    } catch (_) {}
  }, [year, monthIndex, categories, monthlyNotes, budgetSummary, budgetNotes, markedDone, isComplete])

  useEffect(() => {
    save()
  }, [save])

  const addCategory = useCallback(() => {
    setCategories((prev) => [...prev, { id: 'c' + Date.now(), name: '', budget: 0, actual: 0 }])
  }, [])

  const updateCategory = useCallback((id: string, field: keyof CategoryRow, value: string | number) => {
    setCategories((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, [field]: field === 'name' ? value : Number(value) || 0 }
          : c
      )
    )
  }, [])

  const removeCategory = useCallback((id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id))
  }, [])

  const handleGenerateAI = useCallback(async () => {
    setAiError(null)
    setAiLoading(true)
    try {
      const monthLabel = formatMonthLabel(year, monthIndex)
      const payload = {
        month: monthLabel,
        categories: categories.map((c) => ({ name: c.name, budget: c.budget, actual: c.actual })),
        totalBudget,
        totalActual,
        totalVariance,
      }
      const sections = await generateFoundationTool(
        'budget-tracker',
        startup.toPayload(),
        JSON.stringify(payload)
      )
      const map: Record<string, string> = {}
      sections.forEach((s) => {
        map[s.id] = s.content
      })
      if (map.budgetSummary != null) setBudgetSummary(map.budgetSummary)
      if (map.budgetNotes != null) setBudgetNotes(map.budgetNotes)
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'AI generation failed')
    } finally {
      setAiLoading(false)
    }
  }, [year, monthIndex, categories, totalBudget, totalActual, totalVariance, startup])

  const copySummary = useCallback(() => {
    const text =
      budgetSummary ||
      `${formatMonthLabel(year, monthIndex)}: Budget $${totalBudget.toLocaleString()} vs Actual $${totalActual.toLocaleString()} (${totalVariance > 0 ? 'under' : totalVariance < 0 ? 'over' : 'on budget'} by $${Math.abs(totalVariance).toLocaleString()})`
    if (text) navigator.clipboard.writeText(text)
  }, [budgetSummary, year, monthIndex, totalBudget, totalActual, totalVariance])

  const monthLabel = formatMonthLabel(year, monthIndex)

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
            <span>Budget Tracker</span>
          </nav>
          <Link to="/demo/financials" className={styles.backLink} aria-label="Back to Financials">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>🔥</span>
            <div>
              <h1 className={styles.pageTitle}>Budget Tracker</h1>
              <p className={styles.pageTitleAr}>تتبع المصاريف</p>
              <p className={styles.pageDesc}>Track your monthly budget vs actuals with category breakdowns. All numbers update from your inputs; use AI to generate summary and insights.</p>
            </div>
            <CompletionStatusBadge isComplete={isComplete} onMarkDone={handleMarkDone} />
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.monthRow}>
              <label className={styles.monthLabel}>Month</label>
              <select
                className={styles.monthSelect}
                value={monthIndex}
                onChange={(e) => setMonthIndex(Number(e.target.value))}
              >
                {MONTHS.map((_, i) => (
                  <option key={i} value={i}>{MONTHS[i]} {year}</option>
                ))}
              </select>
              <select
                className={styles.yearSelect}
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
              >
                {[2024, 2025, 2026, 2027].map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            <div className={styles.summaryCards}>
              <div className={styles.summaryCardBlue}>
                <div className={styles.summaryCardLabel}>Budget</div>
                <div className={styles.summaryCardValue}>${totalBudget.toLocaleString()}</div>
              </div>
              <div className={styles.summaryCardGrey}>
                <div className={styles.summaryCardLabel}>Actual</div>
                <div className={styles.summaryCardValue}>${totalActual.toLocaleString()}</div>
              </div>
              <div className={totalVariance >= 0 ? styles.summaryCardGreen : styles.summaryCardRed}>
                <div className={styles.summaryCardLabel}>Variance</div>
                <div className={styles.summaryCardValue}>
                  {totalVariance > 0 ? '+' : ''}${totalVariance.toLocaleString()}
                </div>
              </div>
            </div>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.thCategory}>Category</th>
                    <th className={styles.thNum}>Budget</th>
                    <th className={styles.thNum}>Actual</th>
                    <th className={styles.thNum}>Variance</th>
                    <th className={styles.thAction} aria-label="Remove" />
                  </tr>
                </thead>
                <tbody>
                  {categories.map((c) => {
                    const budget = Number(c.budget) || 0
                    const actual = Number(c.actual) || 0
                    const variance = budget - actual
                    const pct = budget > 0 ? Math.min((actual / budget) * 100, 120) : 0
                    const barStyle = variance < 0 ? 'over' : variance > 0 ? 'under' : 'on'
                    return (
                      <tr key={c.id} className={styles.tr}>
                        <td className={styles.tdCategory}>
                          <div className={styles.barTrack}>
                            <div className={`${styles.barFill} ${styles['barFill_' + barStyle]}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                          </div>
                          <input type="text" className={styles.inputCategory} value={c.name} onChange={(e) => updateCategory(c.id, 'name', e.target.value)} placeholder="Category" />
                        </td>
                        <td className={styles.tdNum}>
                          <input type="number" className={styles.inputNum} value={c.budget || ''} onChange={(e) => updateCategory(c.id, 'budget', e.target.value)} min={0} step={100} />
                        </td>
                        <td className={styles.tdNum}>
                          <input type="number" className={styles.inputNum} value={c.actual || ''} onChange={(e) => updateCategory(c.id, 'actual', e.target.value)} min={0} step={100} />
                        </td>
                        <td className={styles.tdVariance}>
                          <span className={variance > 0 ? styles.varGreen : variance < 0 ? styles.varRed : styles.varNeutral}>
                            {variance > 0 ? '+' : ''}{variance.toLocaleString()}
                          </span>
                        </td>
                        <td className={styles.tdAction}>
                          <button type="button" className={styles.removeBtn} onClick={() => removeCategory(c.id)} aria-label="Remove">×</button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
                <tfoot>
                  <tr className={styles.totalRow}>
                    <td className={styles.tdCategory}>TOTAL</td>
                    <td className={styles.tdNum}>${totalBudget.toLocaleString()}</td>
                    <td className={styles.tdNum}>${totalActual.toLocaleString()}</td>
                    <td className={styles.tdVariance}>
                      <span className={totalVariance > 0 ? styles.varGreen : totalVariance < 0 ? styles.varRed : styles.varNeutral}>
                        {totalVariance > 0 ? '+' : ''}{totalVariance.toLocaleString()}
                      </span>
                    </td>
                    <td className={styles.tdAction} />
                  </tr>
                </tfoot>
              </table>
            </div>
            <button type="button" className={styles.addCategoryBtn} onClick={addCategory}>+ Add Category</button>

            <section className={styles.notesSection}>
              <h3 className={styles.sectionTitle}>Monthly Notes</h3>
              <textarea className={styles.textArea} value={monthlyNotes} onChange={(e) => setMonthlyNotes(e.target.value)} placeholder="e.g. No physical office until 20+ people. 10% monthly buffer." rows={3} />
            </section>

            <div className={styles.autoOutput}>
              <div className={styles.autoOutputHeader}>
                <h3 className={styles.autoOutputTitle}>✦ Auto-generated Output</h3>
                <p className={styles.autoOutputTitleAr}>Budget · الميزانية</p>
              </div>
              <div className={styles.summaryBox}>
                <p className={styles.summaryText}>
                  {budgetSummary || `${monthLabel}: Budget $${totalBudget.toLocaleString()} vs Actual $${totalActual.toLocaleString()} (${totalVariance > 0 ? 'under' : totalVariance < 0 ? 'over' : 'on budget'} by $${Math.abs(totalVariance).toLocaleString()})`}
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
              <p className={styles.guideText}>Track every dollar: what you planned to spend vs what you actually spent. Startups that track budgets survive 2x longer than those that don&apos;t.</p>
              <p className={styles.guideTextAr}>تتبع كل دولار: ما خططت لإنفاقه مقابل ما أنفقته فعلاً.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Set budget amounts per category</li>
                <li>Enter actual spending monthly</li>
                <li>Review variance (over/under)</li>
                <li>Adjust next month&apos;s budget based on learnings</li>
              </ol>
            </div>
            {budgetNotes && (
              <div className={styles.insightBlock}>
                <h4 className={styles.insightTitle}>BUDGET NOTES</h4>
                <p className={styles.insightText}>{budgetNotes}</p>
              </div>
            )}
            <div className={styles.exampleBlock}>
              <h4 className={styles.exampleTitle}>EXAMPLE</h4>
              <pre className={styles.examplePre}>{`{"month":"Feb 2026","categories":[
  {"name":"Salaries","budget":14000,"actual":14000},
  {"name":"Marketing","budget":1500,"actual":1200}
]}`}</pre>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Set your budget at the START of each month, not the end. A budget isn&apos;t a record of what happened — it&apos;s a plan for what should happen.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>Pre-filled sample data. Change any value to see totals and variance update instantly. Use Generate with AI for summary and insights.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
