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
import styles from './FundraisingTracker.module.css'

const STORAGE_KEY = 'aurora-fundraising-tracker'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const STAGES = [
  { id: 'research', label: 'Research' },
  { id: 'outreach', label: 'Outreach' },
  { id: 'meeting', label: 'Meeting' },
  { id: 'due_diligence', label: 'Due Diligence' },
  { id: 'committed', label: 'Committed' },
  { id: 'wired', label: 'Wired' },
]

const INVESTOR_TYPES = ['VC', 'Angel', 'Accelerator', 'Other']

const COMMITTED_STAGES = ['committed', 'wired']

interface Investor {
  id: string
  name: string
  type: string
  stage: string
  amount: number
  lastContact: string
  notes: string
}

const DEFAULT_INVESTORS: Investor[] = [
  { id: '1', name: '500 Global MENA', type: 'VC', stage: 'meeting', amount: 150000, lastContact: '2026-02-15', notes: 'GP at conference. Follow-up scheduled.' },
  { id: '2', name: 'Ahmed (Angel)', type: 'Angel', stage: 'committed', amount: 50000, lastContact: '2026-02-18', notes: 'Verbally. Sending SAFE.' },
  { id: '3', name: 'Flat6Labs', type: 'Accelerator', stage: 'outreach', amount: 0, lastContact: '2026-02-20', notes: 'Deck via warm intro.' },
]

function loadStored(): Partial<{
  investors: Investor[]
  raiseGoal: string
  notes: string
  fundraisingSummary: string
  fundraisingNotes: string
  markedDone: boolean
}> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

function formatCurrency(n: number): string {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3) return `$${(n / 1e3).toFixed(0)}K`
  return `$${Math.round(n).toLocaleString()}`
}

export function FundraisingTracker() {
  const startup = useStartupContext()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [investors, setInvestors] = useState<Investor[]>(DEFAULT_INVESTORS)
  const [raiseGoal, setRaiseGoal] = useState('')
  const [notes, setNotes] = useState('')
  const [fundraisingSummary, setFundraisingSummary] = useState('')
  const [fundraisingNotes, setFundraisingNotes] = useState('')
  const [markedDone, setMarkedDone] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)

  useEffect(() => {
    const stored = loadStored()
    if (Array.isArray(stored.investors) && stored.investors.length > 0) setInvestors(stored.investors)
    if (stored.raiseGoal != null) setRaiseGoal(stored.raiseGoal)
    if (stored.notes != null) setNotes(stored.notes)
    if (stored.fundraisingSummary != null) setFundraisingSummary(stored.fundraisingSummary)
    if (stored.fundraisingNotes != null) setFundraisingNotes(stored.fundraisingNotes)
    if (stored.markedDone === true) setMarkedDone(true)
  }, [])

  const { committed, pipeline } = useMemo(() => {
    let committedSum = 0
    let pipelineSum = 0
    investors.forEach((i) => {
      const amt = Number(i.amount) || 0
      if (COMMITTED_STAGES.includes(i.stage)) committedSum += amt
      else pipelineSum += amt
    })
    return { committed: committedSum, pipeline: pipelineSum }
  }, [investors])

  const allDataComplete = investors.length > 0
  const isComplete = markedDone || allDataComplete
  const handleMarkDone = useCallback(() => setMarkedDone(true), [])

  const save = useCallback(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          investors,
          raiseGoal,
          notes,
          fundraisingSummary,
          fundraisingNotes,
          markedDone,
          completed: isComplete,
        })
      )
    } catch (_) {}
  }, [investors, raiseGoal, notes, fundraisingSummary, fundraisingNotes, markedDone, isComplete])

  useEffect(() => {
    save()
  }, [save])

  const addInvestor = useCallback(() => {
    setInvestors((prev) => [
      ...prev,
      { id: String(Date.now()), name: '', type: 'VC', stage: 'research', amount: 0, lastContact: '', notes: '' },
    ])
  }, [])

  const updateInvestor = useCallback((id: string, field: keyof Investor, value: string | number) => {
    setInvestors((prev) =>
      prev.map((i) => (i.id === id ? { ...i, [field]: field === 'amount' ? Number(value) || 0 : value } : i))
    )
  }, [])

  const removeInvestor = useCallback((id: string) => {
    setInvestors((prev) => prev.filter((i) => i.id !== id))
  }, [])

  const handleGenerateAI = useCallback(async () => {
    setAiError(null)
    setAiLoading(true)
    try {
      const payload = {
        investors: investors.map((i) => ({ name: i.name, type: i.type, stage: i.stage, amount: i.amount })),
        committed,
        pipeline,
        raiseGoal,
      }
      const sections = await generateFoundationTool(
        'fundraising-tracker',
        startup.toPayload(),
        JSON.stringify(payload)
      )
      const map: Record<string, string> = {}
      sections.forEach((s) => {
        map[s.id] = s.content
      })
      if (map.fundraisingSummary != null) setFundraisingSummary(map.fundraisingSummary)
      if (map.fundraisingNotes != null) setFundraisingNotes(map.fundraisingNotes)
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'AI generation failed')
    } finally {
      setAiLoading(false)
    }
  }, [investors, committed, pipeline, raiseGoal, startup])

  const copySummary = useCallback(() => {
    const text =
      fundraisingSummary ||
      `${investors.length} investors tracked. ${formatCurrency(committed)} committed. ${raiseGoal ? 'Goal: ' + raiseGoal : 'No goal set.'}`
    if (text) navigator.clipboard.writeText(text)
  }, [fundraisingSummary, investors.length, committed, raiseGoal])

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
            <span>Fundraising Tracker</span>
          </nav>
          <Link to="/demo/financials" className={styles.backLink} aria-label="Back to Financials">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📬</span>
            <div>
              <h1 className={styles.pageTitle}>Fundraising Tracker</h1>
              <p className={styles.pageTitleAr}>تتبع جولة التمويل</p>
              <p className={styles.pageDesc}>Track your fundraising pipeline from outreach to close.</p>
            </div>
            <CompletionStatusBadge isComplete={isComplete} onMarkDone={handleMarkDone} />
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.metricsRow}>
              <div className={styles.metricCardGreen}>
                <div className={styles.metricLabel}>Committed</div>
                <div className={styles.metricValue}>{formatCurrency(committed)}</div>
              </div>
              <div className={styles.metricCardBlue}>
                <div className={styles.metricLabel}>Pipeline</div>
                <div className={styles.metricValue}>{formatCurrency(pipeline)}</div>
              </div>
              <div className={styles.metricCardGrey}>
                <div className={styles.metricLabel}>Investors</div>
                <div className={styles.metricValue}>{investors.length}</div>
              </div>
            </div>

            <button type="button" className={styles.addInvestorBtn} onClick={addInvestor}>+ Add Investor</button>

            <div className={styles.investorsTableWrap}>
              <table className={styles.investorsTable}>
                <thead>
                  <tr>
                    <th className={styles.thName}>Name</th>
                    <th className={styles.thType}>Type</th>
                    <th className={styles.thStage}>Stage</th>
                    <th className={styles.thAmount}>Amount</th>
                    <th className={styles.thDate}>Last Contact</th>
                    <th className={styles.thNotes}>Notes</th>
                    <th className={styles.thAction} aria-label="Remove" />
                  </tr>
                </thead>
                <tbody>
                  {investors.map((i) => (
                    <tr key={i.id} className={styles.tr}>
                      <td className={styles.tdName}>
                        <input type="text" className={styles.inputText} value={i.name} onChange={(e) => updateInvestor(i.id, 'name', e.target.value)} placeholder="Investor name" />
                      </td>
                      <td className={styles.tdType}>
                        <select className={styles.select} value={i.type} onChange={(e) => updateInvestor(i.id, 'type', e.target.value)}>
                          {INVESTOR_TYPES.map((t) => (
                            <option key={t} value={t}>{t}</option>
                          ))}
                        </select>
                      </td>
                      <td className={styles.tdStage}>
                        <select className={styles.select} value={i.stage} onChange={(e) => updateInvestor(i.id, 'stage', e.target.value)}>
                          {STAGES.map((s) => (
                            <option key={s.id} value={s.id}>{s.label}</option>
                          ))}
                        </select>
                      </td>
                      <td className={styles.tdAmount}>
                        <input type="number" className={styles.inputNum} value={i.amount || ''} onChange={(e) => updateInvestor(i.id, 'amount', e.target.value)} min={0} step={1000} />
                      </td>
                      <td className={styles.tdDate}>
                        <input type="text" className={styles.inputText} value={i.lastContact} onChange={(e) => updateInvestor(i.id, 'lastContact', e.target.value)} placeholder="YYYY-MM-DD" />
                      </td>
                      <td className={styles.tdNotes}>
                        <input type="text" className={styles.inputText} value={i.notes} onChange={(e) => updateInvestor(i.id, 'notes', e.target.value)} placeholder="Notes" />
                      </td>
                      <td className={styles.tdAction}>
                        <button type="button" className={styles.removeBtn} onClick={() => removeInvestor(i.id)} aria-label="Remove">×</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Raise Goal</h3>
              <textarea className={styles.textarea} value={raiseGoal} onChange={(e) => setRaiseGoal(e.target.value)} placeholder="How much are you raising and on what terms?" rows={2} />
            </section>
            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>Notes</h3>
              <textarea className={styles.textarea} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Key fundraising learnings..." rows={3} />
            </section>

            {fundraisingNotes && (
              <div className={styles.insightBlock}>
                <h4 className={styles.insightTitle}>Insights</h4>
                <p className={styles.insightText}>{fundraisingNotes}</p>
              </div>
            )}

            <div className={styles.autoOutput}>
              <div className={styles.autoOutputHeader}>
                <h3 className={styles.autoOutputTitle}>✦ Auto-generated Output</h3>
                <p className={styles.autoOutputTitleAr}>Fundraising · التمويل</p>
              </div>
              <div className={styles.summaryBox}>
                <p className={styles.summaryText}>
                  {fundraisingSummary || `${investors.length} investors tracked. ${formatCurrency(committed)} committed. ${raiseGoal ? 'Goal: ' + raiseGoal.slice(0, 60) + (raiseGoal.length > 60 ? '…' : '') : 'No goal set.'}`}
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
              <p className={styles.guideText}>Fundraising is a sales funnel. Track every investor from first contact to wire transfer. The best founders treat fundraising like a sprint — organized, measured, and time-boxed.</p>
              <p className={styles.guideTextAr}>التمويل هو قمع مبيعات. تتبع كل مستثمر من أول تواصل حتى التحويل.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Add investors to your pipeline</li>
                <li>Track stage: Research → Outreach → Meeting → Due Diligence → Committed → Wired</li>
                <li>Log notes after every interaction</li>
                <li>Review conversion rates between stages</li>
              </ol>
            </div>
            {raiseGoal && (
              <div className={styles.raiseGoalBlock}>
                <h4 className={styles.raiseGoalTitle}>RAISEGOAL</h4>
                <p className={styles.raiseGoalText}>{raiseGoal}</p>
              </div>
            )}
            <div className={styles.exampleBlock}>
              <h4 className={styles.exampleTitle}>EXAMPLE</h4>
              <pre className={styles.examplePre}>{`{"investors":[{"id":"1","name":"500 Global MENA","type":"VC","stage":"meeting","amount":150000,"lastContact":"2026-02-15"},{"id":"2","name":"Ahmed (Angel)","type":"Angel","stage":"committed","amount":50000}]}`}</pre>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Fundraising is a numbers game: 100 outreach → 30 meetings → 10 follow-ups → 3–5 commits. Track your conversion rates and optimize the funnel.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>Pre-filled sample data. Add investors, update stages and amounts to see Committed and Pipeline update. Use Generate with AI for summary and tips.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
