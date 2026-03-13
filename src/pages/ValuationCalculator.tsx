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
import styles from './ValuationCalculator.module.css'

const STORAGE_KEY = 'aurora-valuation-calculator'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

function formatVal(n: number): string {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3) return `$${(n / 1e3).toFixed(0)}K`
  return `$${Math.round(n).toLocaleString()}`
}

function loadStored(): Partial<{
  mrr: number
  mrrGrowth: number
  comparableMultiple: number
  plannedRaise: number
  equityOffered: number
  valuationJustification: string
  notes: string
  valuationSummary: string
  valuationNotes: string
  markedDone: boolean
}> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

export function ValuationCalculator() {
  const startup = useStartupContext()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [mrr, setMrr] = useState(12000)
  const [mrrGrowth, setMrrGrowth] = useState(22)
  const [comparableMultiple, setComparableMultiple] = useState(20)
  const [plannedRaise, setPlannedRaise] = useState(500000)
  const [equityOffered, setEquityOffered] = useState(16.7)
  const [valuationJustification, setValuationJustification] = useState('')
  const [notes, setNotes] = useState('')
  const [valuationSummary, setValuationSummary] = useState('')
  const [valuationNotes, setValuationNotes] = useState('')
  const [markedDone, setMarkedDone] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)

  useEffect(() => {
    const stored = loadStored()
    if (stored.mrr != null) setMrr(stored.mrr)
    if (stored.mrrGrowth != null) setMrrGrowth(stored.mrrGrowth)
    if (stored.comparableMultiple != null) setComparableMultiple(stored.comparableMultiple)
    if (stored.plannedRaise != null) setPlannedRaise(stored.plannedRaise)
    if (stored.equityOffered != null) setEquityOffered(stored.equityOffered)
    if (stored.valuationJustification != null) setValuationJustification(stored.valuationJustification)
    if (stored.notes != null) setNotes(stored.notes)
    if (stored.valuationSummary != null) setValuationSummary(stored.valuationSummary)
    if (stored.valuationNotes != null) setValuationNotes(stored.valuationNotes)
    if (stored.markedDone === true) setMarkedDone(true)
  }, [])

  const arr = useMemo(() => (Number(mrr) || 0) * 12, [mrr])
  const revenueMultipleVal = useMemo(() => arr * (Number(comparableMultiple) || 0), [arr, comparableMultiple])
  const raiseEquityVal = useMemo(() => {
    const eq = Number(equityOffered) || 0
    if (eq <= 0) return 0
    return (Number(plannedRaise) || 0) * (100 - eq) / eq
  }, [plannedRaise, equityOffered])
  const growthAdjustedVal = useMemo(() => {
    const growth = Number(mrrGrowth) || 0
    return arr * 10 * (1 + growth / 10)
  }, [arr, mrrGrowth])
  const averageVal = useMemo(() => {
    const count = raiseEquityVal > 0 ? 3 : 2
    const sum = revenueMultipleVal + (raiseEquityVal > 0 ? raiseEquityVal : 0) + growthAdjustedVal
    return count > 0 ? sum / count : 0
  }, [revenueMultipleVal, raiseEquityVal, growthAdjustedVal])

  const allDataComplete = (Number(mrr) || 0) > 0 && (Number(comparableMultiple) || 0) > 0
  const isComplete = markedDone || allDataComplete
  const handleMarkDone = useCallback(() => setMarkedDone(true), [])

  const save = useCallback(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          mrr,
          mrrGrowth,
          comparableMultiple,
          plannedRaise,
          equityOffered,
          valuationJustification,
          notes,
          valuationSummary,
          valuationNotes,
          markedDone,
          completed: isComplete,
        })
      )
    } catch (_) {}
  }, [mrr, mrrGrowth, comparableMultiple, plannedRaise, equityOffered, valuationJustification, notes, valuationSummary, valuationNotes, markedDone, isComplete])

  useEffect(() => {
    save()
  }, [save])

  const handleGenerateAI = useCallback(async () => {
    setAiError(null)
    setAiLoading(true)
    try {
      const payload = {
        mrr,
        mrrGrowth,
        comparableMultiple,
        arr,
        revenueMultipleVal,
        raiseEquityVal,
        growthAdjustedVal,
        averageVal,
        plannedRaise,
        equityOffered,
      }
      const sections = await generateFoundationTool(
        'valuation-calculator',
        startup.toPayload(),
        JSON.stringify(payload)
      )
      const map: Record<string, string> = {}
      sections.forEach((s) => {
        map[s.id] = s.content
      })
      if (map.valuationSummary != null) setValuationSummary(map.valuationSummary)
      if (map.valuationNotes != null) setValuationNotes(map.valuationNotes)
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'AI generation failed')
    } finally {
      setAiLoading(false)
    }
  }, [mrr, mrrGrowth, comparableMultiple, arr, revenueMultipleVal, raiseEquityVal, growthAdjustedVal, averageVal, plannedRaise, equityOffered, startup])

  const copySummary = useCallback(() => {
    const text = valuationSummary || `ARR: ${formatVal(arr)}. Revenue multiple: ${formatVal(revenueMultipleVal)}. Raise: ${formatVal(plannedRaise)} for ${equityOffered}%.`
    if (text) navigator.clipboard.writeText(text)
  }, [valuationSummary, arr, revenueMultipleVal, plannedRaise, equityOffered])

  const methodsCount = [revenueMultipleVal, raiseEquityVal, growthAdjustedVal].filter((v) => v > 0).length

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
            <span>Valuation</span>
          </nav>
          <Link to="/demo/financials" className={styles.backLink} aria-label="Back to Financials">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📊</span>
            <div>
              <h1 className={styles.pageTitle}>Valuation</h1>
              <p className={styles.pageTitleAr}>تقييم الشركة</p>
              <p className={styles.pageDesc}>Calculate your startup valuation using key methods.</p>
            </div>
            <CompletionStatusBadge isComplete={isComplete} onMarkDone={handleMarkDone} />
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.rangeCard}>
              <div className={styles.rangeLabel}>ESTIMATED VALUATION RANGE</div>
              <div className={styles.rangeValue}>{formatVal(averageVal)}</div>
              <div className={styles.rangeSub}>Average of {methodsCount} methods</div>
            </div>

            <div className={styles.methodsRow}>
              <div className={styles.methodCardBlue}>
                <div className={styles.methodValue}>{formatVal(revenueMultipleVal)}</div>
                <div className={styles.methodSub}>ARR × {comparableMultiple}x</div>
              </div>
              <div className={styles.methodCardPurple}>
                <div className={styles.methodValue}>{raiseEquityVal > 0 ? formatVal(raiseEquityVal) : '—'}</div>
                <div className={styles.methodSub}>Pre-money</div>
              </div>
              <div className={styles.methodCardGreen}>
                <div className={styles.methodValue}>{formatVal(growthAdjustedVal)}</div>
                <div className={styles.methodSub}>10x × (1 + {mrrGrowth}/10) premium</div>
              </div>
            </div>

            <div className={styles.inputsGrid}>
              <div className={styles.inputGroup}>
                <label className={styles.inputLabel}>Monthly Revenue (MRR)</label>
                <input type="number" className={styles.input} value={mrr || ''} onChange={(e) => setMrr(Number(e.target.value) || 0)} min={0} step={100} />
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.inputLabel}>MRR Growth (%/mo)</label>
                <input type="number" className={styles.input} value={mrrGrowth || ''} onChange={(e) => setMrrGrowth(Number(e.target.value) || 0)} min={0} step={1} />
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.inputLabel}>Comparable Multiple (x ARR)</label>
                <input type="number" className={styles.input} value={comparableMultiple || ''} onChange={(e) => setComparableMultiple(Number(e.target.value) || 0)} min={0} step={1} />
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.inputLabel}>ARR (auto-calculated)</label>
                <div className={styles.inputReadOnly}>{formatVal(arr)}</div>
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.inputLabel}>Planned Raise ($)</label>
                <input type="number" className={styles.input} value={plannedRaise || ''} onChange={(e) => setPlannedRaise(Number(e.target.value) || 0)} min={0} step={10000} />
              </div>
              <div className={styles.inputGroup}>
                <label className={styles.inputLabel}>Equity Offered (%)</label>
                <input type="number" className={styles.input} value={equityOffered || ''} onChange={(e) => setEquityOffered(Number(e.target.value) || 0)} min={0} max={100} step={0.5} />
              </div>
            </div>

            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Valuation Justification</h3>
              <textarea className={styles.textarea} value={valuationJustification} onChange={(e) => setValuationJustification(e.target.value)} placeholder="Why is your valuation defensible?" rows={3} />
            </section>
            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Notes</h3>
              <textarea className={styles.textarea} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Additional context..." rows={2} />
            </section>

            {valuationNotes && (
              <div className={styles.insightBlock}>
                <h4 className={styles.insightTitle}>Insights</h4>
                <p className={styles.insightText}>{valuationNotes}</p>
              </div>
            )}

            <div className={styles.autoOutput}>
              <div className={styles.autoOutputHeader}>
                <h3 className={styles.autoOutputTitle}>✦ Auto-generated Output</h3>
                <p className={styles.autoOutputTitleAr}>Valuation · التقييم</p>
              </div>
              <div className={styles.summaryBox}>
                <p className={styles.summaryText}>
                  {valuationSummary || `ARR: ${formatVal(arr)}. Revenue multiple: ${formatVal(revenueMultipleVal)}. Raise: ${formatVal(plannedRaise)} for ${equityOffered}%.`}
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
              <p className={styles.guideText}>Startup valuation isn&apos;t an exact science — it&apos;s a negotiation. This tool gives you 3 methods to triangulate a defensible number for investor conversations.</p>
              <p className={styles.guideTextAr}>تقييم الشركة ليس علماً دقيقاً — إنه تفاوض.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Enter your revenue and financial metrics</li>
                <li>Review 3 valuation methods automatically</li>
                <li>Compare results across methods</li>
                <li>Choose the valuation you&apos;ll defend</li>
                <li>Document your justification</li>
              </ol>
            </div>
            <div className={styles.exampleBlock}>
              <h4 className={styles.exampleTitle}>EXAMPLE</h4>
              <pre className={styles.examplePre}>{`{"mrr":12000,"mrrGrowth":22,"arr":144000,"comparableMultiple":20,"plannedRaise":500000,"equityOffered":16.7}`}</pre>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>The best valuation is the one an investor agrees to. Don&apos;t optimize for the highest number — optimize for the best partner at a fair price.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>Pre-filled sample data. Change inputs to see the three methods and average update. Use Generate with AI for summary and tips.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
