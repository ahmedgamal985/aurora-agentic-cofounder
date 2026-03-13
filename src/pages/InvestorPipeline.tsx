import { useState, useCallback, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { CompletionStatusBadge } from '../components/CompletionStatusBadge'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import layoutStyles from './CommandCenter.module.css'
import styles from './InvestorPipeline.module.css'

const STORAGE_KEY = 'aurora-investor-pipeline'
const MARKED_DONE_KEY = 'aurora-investor-pipeline-marked'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const PIPELINE_STAGES: { id: string; label: string; dotColor: string }[] = [
  { id: 'researching', label: 'Researching', dotColor: 'blue' },
  { id: 'contacted', label: 'Contacted', dotColor: 'purple' },
  { id: 'meeting', label: 'Meeting', dotColor: 'yellow' },
  { id: 'due_diligence', label: 'Due Diligence', dotColor: 'orange' },
  { id: 'term_sheet', label: 'Term Sheet', dotColor: 'green' },
  { id: 'closed', label: 'Closed', dotColor: 'greenDark' },
]

export interface PipelineInvestor {
  id: string
  name: string
  amount: number
  type: string
  stage: string
}

function loadStored(): PipelineInvestor[] {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) {
      const parsed = JSON.parse(s)
      if (Array.isArray(parsed)) return parsed.map(normalizeInvestor)
      if (parsed?.investors && Array.isArray(parsed.investors)) return parsed.investors.map(normalizeInvestor)
    }
  } catch (_) {}
  return []
}

function normalizeInvestor(o: unknown, index: number): PipelineInvestor {
  if (!o || typeof o !== 'object') return { id: `inv${index}`, name: '', amount: 0, type: '', stage: 'researching' }
  const x = o as Record<string, unknown>
  const validStage = PIPELINE_STAGES.some((s) => s.id === x.stage) ? (x.stage as string) : 'researching'
  return {
    id: typeof x.id === 'string' ? x.id : `inv${index}-${Date.now()}`,
    name: String(x.name ?? ''),
    amount: Number(x.amount) || 0,
    type: String(x.type ?? ''),
    stage: validStage,
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
  if (parts[0]) return parts[0].slice(0, 2).toUpperCase()
  return '—'
}

function formatCurrency(n: number): string {
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`
  if (n >= 1e3) return `$${(n / 1e3).toFixed(0)}K`
  return `$${Math.round(n).toLocaleString()}`
}

export function InvestorPipeline() {
  const startup = useStartupContext()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [contextInput, setContextInput] = useState('')
  const [investors, setInvestors] = useState<PipelineInvestor[]>(loadStored)
  const [markedDone, setMarkedDone] = useState(() => {
    try {
      return localStorage.getItem(MARKED_DONE_KEY) === 'true'
    } catch (_) {
      return false
    }
  })
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)

  useEffect(() => {
    const stored = loadStored()
    if (stored.length > 0) setInvestors(stored)
    try {
      if (localStorage.getItem(MARKED_DONE_KEY) === 'true') setMarkedDone(true)
    } catch (_) {}
  }, [])

  const save = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(investors))
      localStorage.setItem(MARKED_DONE_KEY, String(markedDone))
    } catch (_) {}
  }, [investors, markedDone])

  useEffect(() => {
    save()
  }, [save])

  const allDataComplete = investors.length > 0
  const isComplete = markedDone || allDataComplete
  const handleMarkDone = useCallback(() => setMarkedDone(true), [])

  const { totalInvestors, pipelineTotal, closedTotal } = useMemo(() => {
    let pipeline = 0
    let closed = 0
    investors.forEach((i) => {
      const amt = Number(i.amount) || 0
      if (i.stage === 'closed') closed += amt
      else pipeline += amt
    })
    return { totalInvestors: investors.length, pipelineTotal: pipeline, closedTotal: closed }
  }, [investors])

  const investorsByStage = useMemo(() => {
    const map: Record<string, PipelineInvestor[]> = {}
    PIPELINE_STAGES.forEach((s) => { map[s.id] = [] })
    investors.forEach((i) => {
      const stage = PIPELINE_STAGES.some((s) => s.id === i.stage) ? i.stage : 'researching'
      if (!map[stage]) map[stage] = []
      map[stage].push(i)
    })
    return map
  }, [investors])

  const handleGenerateAI = useCallback(async () => {
    const input = contextInput.trim()
    setAiError(null)
    setAiLoading(true)
    try {
      const sections = await generateFoundationTool('investor-pipeline', startup.toPayload(), input || undefined)
      const pipelineSection = sections.find((s) => s.id === 'pipelineData')
      let next: PipelineInvestor[] = []
      if (pipelineSection?.content) {
        try {
          const data = typeof pipelineSection.content === 'string' ? JSON.parse(pipelineSection.content) : pipelineSection.content
          const list = Array.isArray(data?.investors) ? data.investors : Array.isArray(data) ? data : []
          next = list.map((o: unknown, idx: number) => normalizeInvestor(o, idx))
        } catch (_) {}
      }
      if (next.length > 0) setInvestors(next)
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'AI generation failed')
    } finally {
      setAiLoading(false)
    }
  }, [contextInput, startup])

  const setInvestorStage = useCallback((id: string, stage: string) => {
    if (!PIPELINE_STAGES.some((s) => s.id === stage)) return
    setInvestors((prev) => prev.map((i) => (i.id === id ? { ...i, stage } : i)))
  }, [])

  const handleDelete = useCallback(() => {
    if (!window.confirm('Clear entire pipeline? This cannot be undone.')) return
    setInvestors([])
    setContextInput('')
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch (_) {}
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
            <span>Investor Pipeline</span>
          </nav>
          <Link to="/demo/financials" className={styles.backLink} aria-label="Back to Financials">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>🛡</span>
            <div>
              <h1 className={styles.pageTitle}>Investor Pipeline</h1>
              <p className={styles.pageTitleAr}>قائمة المستثمرين</p>
              <p className={styles.pageDesc}>Track every investor conversation in a visual pipeline. One input below — AI generates the pipeline. Auto-saved.</p>
            </div>
          </div>
          <CompletionStatusBadge isComplete={isComplete} onMarkDone={handleMarkDone} />
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.oneInputSection}>
          <label className={styles.oneInputLabel}>Describe your investor pipeline</label>
          <p className={styles.oneInputHint}>أسماء الصناديق أو المستثمرين، المراحل، المبالغ — اكتب بأي شكل، الـ AI يرتبها في لوحة Kanban ويحفظ تلقائياً.</p>
          <textarea className={styles.oneInputTextarea} value={contextInput} onChange={(e) => setContextInput(e.target.value)} placeholder="e.g. Wa'ed Ventures $300K researching, BECO Capital $200K contacted, 500 Global MENA $150K in meeting, Flat6Labs due diligence, STV term sheet, Sarah Angel $50K closed." rows={4} />
          <div className={styles.oneInputActions}>
            <button type="button" className={styles.generateBtn} onClick={handleGenerateAI} disabled={aiLoading}>
              {aiLoading ? 'Generating…' : 'Generate pipeline with AI ✦'}
            </button>
            {investors.length > 0 && <span className={styles.savedBadge}>Saved</span>}
            <button type="button" className={styles.deleteBtn} onClick={handleDelete}>Delete</button>
          </div>
        </div>

        <div className={styles.summaryRow}>
          <div className={styles.summaryCard}>
            <span className={styles.summaryIcon} aria-hidden>👥</span>
            <div>
              <div className={styles.summaryLabel}>Total Investors</div>
              <div className={styles.summaryValue}>{totalInvestors}</div>
            </div>
          </div>
          <div className={styles.summaryCard}>
            <span className={styles.summaryIcon} aria-hidden>💰</span>
            <div>
              <div className={styles.summaryLabel}>Pipeline Total</div>
              <div className={styles.summaryValue}>{formatCurrency(pipelineTotal)}</div>
            </div>
          </div>
          <div className={styles.summaryCard}>
            <span className={styles.summaryIcon} aria-hidden>📈</span>
            <div>
              <div className={styles.summaryLabel}>Closed</div>
              <div className={styles.summaryValue}>{formatCurrency(closedTotal)}</div>
            </div>
          </div>
        </div>

        {investors.length === 0 ? (
          <div className={styles.emptyState}>
            <p>Generate a pipeline above to see the Kanban board here. It will auto-save.</p>
          </div>
        ) : (
          <div className={styles.kanban}>
            {PIPELINE_STAGES.map((stage) => {
              const list = investorsByStage[stage.id] || []
              const columnTotal = list.reduce((s, i) => s + (Number(i.amount) || 0), 0)
              return (
                <div key={stage.id} className={styles.kanbanColumn}>
                  <div className={styles.kanbanColumnHeader}>
                    <span className={styles.stageDot} data-color={stage.dotColor} />
                    <h3 className={styles.kanbanColumnTitle}>{stage.label}</h3>
                    <span className={styles.kanbanColumnMeta}>{list.length} · {formatCurrency(columnTotal)}</span>
                  </div>
                  <div className={styles.kanbanColumnCards}>
                    {list.map((inv) => (
                      <div key={inv.id} className={styles.investorCard}>
                        <div className={styles.investorCardTop}>
                          <span className={styles.investorInitials}>{getInitials(inv.name)}</span>
                          <span className={styles.investorName}>{inv.name || '—'}</span>
                        </div>
                        <div className={styles.investorAmount}>{formatCurrency(inv.amount)}</div>
                        {inv.type && <div className={styles.investorType}>{inv.type}</div>}
                        <select className={styles.investorStageSelect} value={inv.stage} onChange={(e) => setInvestorStage(inv.id, e.target.value)} aria-label="Move to stage">
                          {PIPELINE_STAGES.map((s) => (
                            <option key={s.id} value={s.id}>{s.label}</option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
