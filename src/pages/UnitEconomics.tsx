import { useState, useMemo, useCallback, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { CompletionStatusBadge } from '../components/CompletionStatusBadge'
import { AiErrorBar } from '../components/AiErrorBar'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import layoutStyles from './CommandCenter.module.css'
import styles from './UnitEconomics.module.css'

const STORAGE_KEY = 'aurora-unit-economics'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

interface CogsItem {
  id: string
  name: string
  amount: number
}

interface ChannelRow {
  id: string
  name: string
  cac: number
  pct: number
}

const DEFAULT_COGS: CogsItem[] = [
  { id: 'c1', name: 'Cloud Infrastructure', amount: 12 },
  { id: 'c2', name: 'AI API Costs', amount: 8 },
  { id: 'c3', name: 'Payment Processing', amount: 8 },
]

const DEFAULT_CHANNELS: ChannelRow[] = [
  { id: 'ch1', name: 'LinkedIn Organic', cac: 25, pct: 35 },
  { id: 'ch2', name: 'Google Ads', cac: 45, pct: 20 },
  { id: 'ch3', name: 'Referrals', cac: 15, pct: 15 },
  { id: 'ch4', name: 'Content/SEO', cac: 10, pct: 30 },
]

const CHANNEL_COLORS = ['#3b82f6', '#a855f7', '#eab308', '#22c55e']

function loadStored(): Partial<{
  arpu: number
  cogsItems: CogsItem[]
  channels: ChannelRow[]
  monthlyChurn: number
  notes: string
  aiSummary: string
  markedDone: boolean
}> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

function formatCurr(n: number): string {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`
  return `$${Number(n).toFixed(2)}`
}

export function UnitEconomics() {
  const location = useLocation()
  const isPlan = location.pathname.includes('/plan/unit-economics')
  const startup = useStartupContext()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [arpu, setArpu] = useState(428)
  const [cogsItems, setCogsItems] = useState<CogsItem[]>(DEFAULT_COGS)
  const [channels, setChannels] = useState<ChannelRow[]>(DEFAULT_CHANNELS)
  const [monthlyChurn, setMonthlyChurn] = useState(3.6)
  const [notes, setNotes] = useState('')
  const [aiSummary, setAiSummary] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)
  const [markedDone, setMarkedDone] = useState(false)

  useEffect(() => {
    const stored = loadStored()
    if (stored.arpu != null) setArpu(stored.arpu)
    if (Array.isArray(stored.cogsItems) && stored.cogsItems.length > 0) setCogsItems(stored.cogsItems)
    if (Array.isArray(stored.channels) && stored.channels.length > 0) setChannels(stored.channels)
    if (stored.monthlyChurn != null) setMonthlyChurn(stored.monthlyChurn)
    if (stored.notes != null) setNotes(stored.notes)
    if (typeof stored.aiSummary === 'string') setAiSummary(stored.aiSummary)
    if (stored.markedDone === true) setMarkedDone(true)
  }, [])

  const totalCOGS = useMemo(() => cogsItems.reduce((s, c) => s + (Number(c.amount) || 0), 0), [cogsItems])
  const profitPerUser = useMemo(() => Math.max(0, (Number(arpu) || 0) - totalCOGS), [arpu, totalCOGS])
  const grossMarginPct = useMemo(() => {
    const a = Number(arpu) || 0
    return a > 0 ? (profitPerUser / a) * 100 : 0
  }, [arpu, profitPerUser])
  const lifespanMonths = useMemo(() => {
    const ch = Number(monthlyChurn) || 0
    return ch > 0 ? 100 / ch : 0
  }, [monthlyChurn])
  const ltv = useMemo(() => profitPerUser * lifespanMonths, [profitPerUser, lifespanMonths])
  const totalPct = useMemo(() => channels.reduce((s, c) => s + (Number(c.pct) || 0), 0), [channels])
  const blendedCAC = useMemo(() => {
    if (totalPct <= 0) return 0
    return channels.reduce((s, c) => s + (Number(c.cac) || 0) * (Number(c.pct) || 0), 0) / totalPct
  }, [channels, totalPct])
  const ltvcacRatio = useMemo(() => (blendedCAC > 0 ? ltv / blendedCAC : 0), [ltv, blendedCAC])
  const paybackMonths = useMemo(() => (profitPerUser > 0 ? blendedCAC / profitPerUser : null), [blendedCAC, profitPerUser])

  const allDataComplete = (Number(arpu) || 0) > 0 && channels.length > 0
  const isComplete = markedDone || allDataComplete
  const handleMarkDone = useCallback(() => setMarkedDone(true), [])

  const save = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ arpu, cogsItems, channels, monthlyChurn, notes, aiSummary, markedDone, completed: isComplete }))
    } catch (_) {}
  }, [arpu, cogsItems, channels, monthlyChurn, notes, aiSummary, markedDone, isComplete])

  useEffect(() => {
    save()
  }, [save])

  const addCogs = useCallback(() => {
    setCogsItems((prev) => [...prev, { id: 'c' + Date.now(), name: '', amount: 0 }])
  }, [])
  const updateCogs = useCallback((id: string, field: 'name' | 'amount', value: string | number) => {
    setCogsItems((prev) =>
      prev.map((c) => (c.id !== id ? c : { ...c, [field]: field === 'amount' ? Number(value) || 0 : value }))
    )
  }, [])
  const removeCogs = useCallback((id: string) => {
    setCogsItems((prev) => prev.filter((c) => c.id !== id))
  }, [])

  const addChannel = useCallback(() => {
    setChannels((prev) => [...prev, { id: 'ch' + Date.now(), name: '', cac: 0, pct: 0 }])
  }, [])
  const updateChannel = useCallback((id: string, field: keyof ChannelRow, value: string | number) => {
    setChannels((prev) =>
      prev.map((ch) =>
        ch.id !== id
          ? ch
          : { ...ch, [field]: field === 'name' ? value : Number(value) || 0 }
      )
    )
  }, [])
  const removeChannel = useCallback((id: string) => {
    setChannels((prev) => prev.filter((c) => c.id !== id))
  }, [])

  const summaryLine = `LTV: ${formatCurr(ltv)} | CAC: ${formatCurr(blendedCAC)} | Ratio: ${ltvcacRatio.toFixed(1)}:1 | Margin: ${grossMarginPct.toFixed(1)}%`
  const copySummary = useCallback(() => {
    navigator.clipboard.writeText(summaryLine).catch(() => {})
  }, [summaryLine])

  const handleGenerateAI = useCallback(async () => {
    setAiError(null)
    setAiLoading(true)
    try {
      const payload = JSON.stringify({
        arpu: Number(arpu) || 0,
        totalCOGS,
        profitPerUser,
        grossMarginPct,
        blendedCAC,
        ltv,
        ltvcacRatio: ltvcacRatio,
        paybackMonths,
        monthlyChurn: Number(monthlyChurn) || 0,
        notes: (notes || '').trim(),
      })
      const sections = await generateFoundationTool('unit-economics-summary', startup.toPayload(), payload)
      const summary = sections.find((s) => s.id === 'summary')?.content?.trim() || ''
      if (summary) setAiSummary(summary)
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'AI generation failed')
    } finally {
      setAiLoading(false)
    }
  }, [arpu, totalCOGS, profitPerUser, grossMarginPct, blendedCAC, ltv, ltvcacRatio, paybackMonths, monthlyChurn, notes, startup])

  const grossMarginOk = grossMarginPct >= 70
  const ltvcacOk = ltvcacRatio >= 3
  const paybackOk = paybackMonths != null && paybackMonths < 12
  const churnOk = monthlyChurn < 5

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
              <Link key={s.id} to={s.id === '01' ? '/demo/foundation' : s.id === '02' ? '/demo/plan' : s.id === '03' ? '/demo/launch' : '/demo/grow'} className={s.id === '02' && isPlan ? layoutStyles.navItemActive : layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
                <span className={layoutStyles.navItemNum}>{s.id}</span>
                <span>{s.title}</span>
                <span className={layoutStyles.navItemAr}>{s.titleAr}</span>
              </Link>
            ))}
          </div>
          <div className={layoutStyles.navGroup}>
            <div className={layoutStyles.navGroupTitle}>MANAGE</div>
            <div className={layoutStyles.navGroupTitleAr}>الإدارة</div>
            <Link to="/demo/financials" className={!isPlan ? layoutStyles.navItemActive : layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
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
            {isPlan ? (
              <>
                <Link to="/demo/plan" className={styles.breadcrumbLink}>Plan</Link>
                <span className={styles.breadcrumbSep}>/</span>
                <span>Unit Economics</span>
              </>
            ) : (
              <>
                <Link to="/demo/financials" className={styles.breadcrumbLink}>Financials</Link>
                <span className={styles.breadcrumbSep}>/</span>
                <span>Unit Economics</span>
              </>
            )}
          </nav>
          <Link to={isPlan ? '/demo/plan' : '/demo/financials'} className={styles.backLink} aria-label={isPlan ? 'Back to Plan' : 'Back to Financials'}>←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📋</span>
            <div>
              <h1 className={styles.pageTitle}>Unit Economics</h1>
              <p className={styles.pageTitleAr}>حسابات الوحدة</p>
              <p className={styles.pageDesc}>Calculate per-unit profitability — the math that proves your business works.</p>
            </div>
          </div>
          <CompletionStatusBadge isComplete={isComplete} onMarkDone={handleMarkDone} />
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <h2 className={styles.dashboardTitle}>UNIT ECONOMICS DASHBOARD</h2>

        <div className={styles.metricsRow}>
          <div className={styles.metricCardDark}>
            <div className={styles.metricLabel}>LTV</div>
            <div className={styles.metricValueGreen}>{formatCurr(ltv)}</div>
          </div>
          <div className={styles.metricCardDark}>
            <div className={styles.metricLabel}>CAC</div>
            <div className={styles.metricValueOrange}>{formatCurr(blendedCAC)}</div>
          </div>
          <div className={styles.metricCardDark}>
            <div className={styles.metricLabel}>LTV:CAC</div>
            <div className={styles.metricValueGreen}>{ltvcacRatio.toFixed(1)}x</div>
          </div>
          <div className={styles.metricCardDark}>
            <div className={styles.metricLabel}>Payback</div>
            <div className={styles.metricValueOrange}>{paybackMonths != null ? `${paybackMonths.toFixed(1)}mo` : '—'}</div>
          </div>
        </div>

        <div className={styles.targetsRow}>
          <div className={styles.targetCard}>
            <div className={styles.targetHeader}>
              <span>Gross Margin</span>
              {grossMarginOk ? <span className={styles.targetIcon} aria-hidden>☀</span> : null}
            </div>
            <div className={styles.targetValue}>{grossMarginPct.toFixed(1)}%</div>
            <div className={styles.targetGoal}>Target: ≥ 70%</div>
          </div>
          <div className={styles.targetCard}>
            <div className={styles.targetHeader}>
              <span>LTV:CAC</span>
              {ltvcacOk ? <span className={styles.targetIcon} aria-hidden>☀</span> : null}
            </div>
            <div className={styles.targetValue}>{ltvcacRatio.toFixed(1)}:1</div>
            <div className={styles.targetGoal}>Target: ≥ 3:1</div>
          </div>
          <div className={styles.targetCard}>
            <div className={styles.targetHeader}>
              <span>Payback</span>
              {paybackOk ? <span className={styles.targetIcon} aria-hidden>☀</span> : null}
            </div>
            <div className={styles.targetValue}>{paybackMonths != null ? `${paybackMonths.toFixed(1)} mo` : '—'}</div>
            <div className={styles.targetGoal}>Target: &lt; 12 mo</div>
          </div>
          <div className={styles.targetCard}>
            <div className={styles.targetHeader}>
              <span>Churn</span>
              {churnOk ? <span className={styles.targetCheck} aria-hidden>✓</span> : null}
            </div>
            <div className={styles.targetValue}>{monthlyChurn}%</div>
            <div className={styles.targetGoal}>Target: &lt; 5%/mo</div>
          </div>
        </div>

        <div className={styles.contentGrid}>
          <div className={styles.mainCol}>
            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Revenue Per User</h3>
              <p className={styles.sectionSub}>ARPU ($/user/month)</p>
              <div className={styles.inputRow}>
                <input type="number" className={styles.inputNum} min={0} step={1} value={arpu || ''} onChange={(e) => setArpu(Number(e.target.value) || 0)} />
                <div className={styles.autoField}>
                  <span className={styles.autoLabel}>Annual (auto)</span>
                  <span className={styles.autoValue}>{formatCurr((Number(arpu) || 0) * 12)}/yr</span>
                </div>
              </div>
            </section>

            <section className={styles.section}>
              <div className={styles.sectionHeader}>
                <h3 className={styles.sectionTitle}>COGS (Cost to Serve per User/Month)</h3>
                <span className={styles.cogsTotal}>Total: {formatCurr(totalCOGS)}/user</span>
              </div>
              <ul className={styles.cogsList}>
                {cogsItems.map((c) => (
                  <li key={c.id} className={styles.cogsItem}>
                    <input type="text" className={styles.cogsName} value={c.name} onChange={(e) => updateCogs(c.id, 'name', e.target.value)} placeholder="Name" />
                    <input type="number" className={styles.cogsAmount} min={0} step={1} value={c.amount || ''} onChange={(e) => updateCogs(c.id, 'amount', e.target.value)} />
                    <button type="button" className={styles.removeBtn} onClick={() => removeCogs(c.id)} aria-label="Remove">×</button>
                  </li>
                ))}
              </ul>
              <button type="button" className={styles.addDashed} onClick={addCogs}>+ Add Cost Item</button>

              <div className={styles.grossBarWrap}>
                <div className={styles.grossBarLabel}>Gross Margin</div>
                <div className={styles.grossBarTrack}>
                  <div className={styles.grossBarFill} style={{ width: `${Math.min(100, grossMarginPct)}%` }} />
                </div>
                <div className={styles.grossBarPct}>{grossMarginPct.toFixed(1)}%</div>
                <div className={styles.grossBarDetail}>
                  <span className={styles.profitLabel}>Profit: {formatCurr(profitPerUser)}/user</span>
                  <span className={styles.cogsLabel}>COGS: {formatCurr(totalCOGS)}/user</span>
                </div>
              </div>
            </section>

            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Customer Acquisition Cost (by Channel)</h3>
              <div className={styles.blendedCac}>Blended: {formatCurr(blendedCAC)}</div>
              <ul className={styles.channelList}>
                {channels.map((ch) => (
                  <li key={ch.id} className={styles.channelItem}>
                    <input type="text" className={styles.channelName} value={ch.name} onChange={(e) => updateChannel(ch.id, 'name', e.target.value)} placeholder="Channel" />
                    <input type="number" className={styles.channelCac} min={0} placeholder="CAC" value={ch.cac || ''} onChange={(e) => updateChannel(ch.id, 'cac', e.target.value)} />
                    <input type="number" className={styles.channelPct} min={0} max={100} placeholder="%" value={ch.pct || ''} onChange={(e) => updateChannel(ch.id, 'pct', e.target.value)} />
                    <button type="button" className={styles.removeBtn} onClick={() => removeChannel(ch.id)} aria-label="Remove">×</button>
                  </li>
                ))}
              </ul>
              <button type="button" className={styles.addDashed} onClick={addChannel}>+ Add Channel</button>
              {totalPct > 0 && (
                <div className={styles.channelBar}>
                  {channels.map((ch, i) => (
                    <div
                      key={ch.id}
                      className={styles.channelBarSeg}
                      style={{ width: `${(Number(ch.pct) || 0) / totalPct * 100}%`, background: CHANNEL_COLORS[i % CHANNEL_COLORS.length] }}
                      title={`${ch.name} ${ch.pct}%, ${formatCurr(ch.cac)}`}
                    />
                  ))}
                </div>
              )}
            </section>

            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Churn & Lifetime Value</h3>
              <div className={styles.inputRow}>
                <div className={styles.fieldGroup}>
                  <label>Monthly Churn (%)</label>
                  <input type="number" className={styles.inputNum} min={0} max={100} step={0.1} value={monthlyChurn || ''} onChange={(e) => setMonthlyChurn(Number(e.target.value) || 0)} />
                </div>
                <div className={styles.autoField}>
                  <span className={styles.autoLabel}>Avg Lifespan (auto)</span>
                  <span className={styles.autoValue}>{lifespanMonths.toFixed(1)} months</span>
                </div>
              </div>
              <div className={styles.ltvBlock}>
                <span className={styles.autoLabel}>LTV (auto)</span>
                <span className={styles.ltvValue}>{formatCurr(ltv)}</span>
              </div>
              <p className={styles.formula}>
                LTV = ARPU × Gross Margin × Lifespan = {formatCurr(arpu)} × {(grossMarginPct / 100).toFixed(2)} × {lifespanMonths.toFixed(1)} = {formatCurr(ltv)}
              </p>
            </section>

            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Notes & Assumptions</h3>
              <p className={styles.sectionSub}>Key assumptions behind your numbers...</p>
              <textarea className={styles.notesArea} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g. ARPU blended from Solo vs Lifetime tiers; churn from last 3 months." rows={3} />
            </section>

            <section className={styles.autoOutput}>
              <div className={styles.autoOutputHeader}>
                <h3 className={styles.autoOutputTitle}>✦ Auto-generated Output</h3>
                <button type="button" className={styles.copyBtn} onClick={copySummary}>Copy</button>
              </div>
              <p className={styles.autoOutputTitleAr}>Unit Economics · اقتصاديات الوحدة</p>
              <p className={styles.autoOutputText}>{summaryLine}</p>
              <div className={styles.aiBlock}>
                <button type="button" className={styles.generateAiBtn} onClick={handleGenerateAI} disabled={aiLoading}>
                  {aiLoading ? 'Generating…' : 'Generate with AI ✦'}
                </button>
                {aiSummary ? <p className={styles.aiSummary}>{aiSummary}</p> : null}
              </div>
            </section>
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Unit Economics is the #1 thing VCs scrutinize. It answers: &quot;Do you make more money from a customer than it costs to acquire and serve them?&quot; LTV:CAC ≥ 3:1 and gross margin ≥ 70% = fundable business.</p>
              <p className={styles.guideTextAr}>اقتصاديات الوحدة تجيب على هل تكسب من العميل أكثر مما يكلف اكتسابه؟</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Enter your ARPU (average revenue per user per month)</li>
                <li>Add cost to serve one user (COGS per user)</li>
                <li>Enter CAC by channel — the calculator blends automatically</li>
                <li>Set your monthly churn rate</li>
                <li>Review all calculated metrics: gross margin, LTV, LTV:CAC, payback</li>
                <li>Check the health scorecard — all green = investor-ready</li>
              </ol>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>These ratios CHANGE as you scale. Paid channels increase CAC, more users increase support costs, AI usage increases COGS. Model your unit economics at 10x current scale to make sure they still work.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
