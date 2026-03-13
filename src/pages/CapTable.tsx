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
import styles from './CapTable.module.css'

const STORAGE_KEY = 'aurora-cap-table'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const SHAREHOLDER_TYPES = ['founder', 'esop', 'advisor', 'investor'] as const
type ShareholderType = (typeof SHAREHOLDER_TYPES)[number]

const BAR_COLORS: Record<ShareholderType, string> = {
  founder: '#2563eb',
  esop: '#ea580c',
  advisor: '#0891b2',
  investor: '#16a34a',
}

interface Shareholder {
  id: string
  name: string
  type: ShareholderType
  shares: number
  vesting: string
}

const DEFAULT_SHAREHOLDERS: Shareholder[] = [
  { id: 's1', name: 'Omar Khalil (CEO)', type: 'founder', shares: 6000000, vesting: '4yr/1yr cliff' },
  { id: 's2', name: 'Karim Nasser (CTO)', type: 'founder', shares: 4000000, vesting: '4yr/1yr cliff' },
  { id: 's3', name: 'ESOP Pool', type: 'esop', shares: 1000000, vesting: 'Per grant' },
  { id: 's4', name: 'Advisor 1', type: 'advisor', shares: 50000, vesting: '2yr/quarterly' },
  { id: 's5', name: 'Advisor 2', type: 'advisor', shares: 50000, vesting: '2yr/quarterly' },
]

function loadStored(): Partial<{
  totalAuthorizedShares: number
  shareholders: Shareholder[]
  capTableNotes: string
  capTableSummary: string
  capTableNotesAI: string
  markedDone: boolean
}> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

export function CapTable() {
  const startup = useStartupContext()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [totalAuthorizedShares, setTotalAuthorizedShares] = useState(10000000)
  const [shareholders, setShareholders] = useState<Shareholder[]>(DEFAULT_SHAREHOLDERS)
  const [capTableNotes, setCapTableNotes] = useState('')
  const [capTableSummary, setCapTableSummary] = useState('')
  const [capTableNotesAI, setCapTableNotesAI] = useState('')
  const [markedDone, setMarkedDone] = useState(false)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)

  useEffect(() => {
    const stored = loadStored()
    if (stored.totalAuthorizedShares != null) setTotalAuthorizedShares(stored.totalAuthorizedShares)
    if (Array.isArray(stored.shareholders) && stored.shareholders.length > 0) setShareholders(stored.shareholders)
    if (stored.capTableNotes != null) setCapTableNotes(stored.capTableNotes)
    if (stored.capTableSummary != null) setCapTableSummary(stored.capTableSummary)
    if (stored.capTableNotesAI != null) setCapTableNotesAI(stored.capTableNotesAI)
    if (stored.markedDone === true) setMarkedDone(true)
  }, [])

  const { withPct, totalShares, totalPct } = useMemo(() => {
    const total = totalAuthorizedShares || 1
    const withPct = shareholders.map((s) => ({
      ...s,
      pct: total > 0 ? ((Number(s.shares) || 0) / total) * 100 : 0,
    }))
    const totalShares = withPct.reduce((sum, s) => sum + (Number(s.shares) || 0), 0)
    const totalPct = total > 0 ? (totalShares / total) * 100 : 0
    return { withPct, totalShares, totalPct }
  }, [shareholders, totalAuthorizedShares])

  const barScale = useMemo(() => {
    const max = Math.max(totalPct, 100)
    return max > 0 ? 100 / max : 1
  }, [totalPct])

  const allDataComplete = totalAuthorizedShares > 0 && shareholders.length > 0
  const isComplete = markedDone || allDataComplete
  const handleMarkDone = useCallback(() => setMarkedDone(true), [])

  const save = useCallback(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          totalAuthorizedShares,
          shareholders,
          capTableNotes,
          capTableSummary,
          capTableNotesAI,
          markedDone,
          completed: isComplete,
        })
      )
    } catch (_) {}
  }, [totalAuthorizedShares, shareholders, capTableNotes, capTableSummary, capTableNotesAI, markedDone, isComplete])

  useEffect(() => {
    save()
  }, [save])

  const updateShareholder = useCallback(
    (id: string, field: keyof Shareholder, value: string | number) => {
      if ((field as string) === 'pct') return
      setShareholders((prev) =>
        prev.map((s) => {
          if (s.id !== id) return s
          if (field === 'type') return { ...s, type: value as ShareholderType }
          if (field === 'shares') return { ...s, shares: Number(value) || 0 }
          if (field === 'name') return { ...s, name: String(value) }
          if (field === 'vesting') return { ...s, vesting: String(value) }
          return s
        })
      )
    },
    []
  )

  const setSharesFromPct = useCallback(
    (id: string, pctValue: number) => {
      const total = totalAuthorizedShares || 1
      const shares = Math.round((pctValue / 100) * total)
      setShareholders((prev) => prev.map((s) => (s.id === id ? { ...s, shares } : s)))
    },
    [totalAuthorizedShares]
  )

  const addShareholder = useCallback(() => {
    setShareholders((prev) => [...prev, { id: 's' + Date.now(), name: '', type: 'founder', shares: 0, vesting: '' }])
  }, [])

  const removeShareholder = useCallback((id: string) => {
    setShareholders((prev) => prev.filter((s) => s.id !== id))
  }, [])

  const handleGenerateAI = useCallback(async () => {
    setAiError(null)
    setAiLoading(true)
    try {
      const payload = {
        totalAuthorizedShares,
        shareholders: withPct.map((s) => ({ name: s.name, type: s.type, shares: s.shares, pct: s.pct })),
        totalShares,
        totalPct,
        capTableNotes,
      }
      const sections = await generateFoundationTool(
        'cap-table',
        startup.toPayload(),
        JSON.stringify(payload)
      )
      const map: Record<string, string> = {}
      sections.forEach((s) => {
        map[s.id] = s.content
      })
      if (map.capTableSummary != null) setCapTableSummary(map.capTableSummary)
      if (map.capTableNotes != null) setCapTableNotesAI(map.capTableNotes)
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'AI generation failed')
    } finally {
      setAiLoading(false)
    }
  }, [totalAuthorizedShares, withPct, totalShares, totalPct, capTableNotes, startup])

  const copySummary = useCallback(() => {
    const text = capTableSummary || `${shareholders.length} shareholders. Total: ${totalShares.toLocaleString()} shares (${totalPct.toFixed(1)}%).`
    if (text) navigator.clipboard.writeText(text)
  }, [capTableSummary, shareholders.length, totalShares, totalPct])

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
            <span>Cap Table</span>
          </nav>
          <Link to="/demo/financials" className={styles.backLink} aria-label="Back to Financials">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>🎓</span>
            <div>
              <h1 className={styles.pageTitle}>Cap Table</h1>
              <p className={styles.pageTitleAr}>جدول الحصص</p>
              <p className={styles.pageDesc}>Track equity ownership and manage dilution across funding rounds.</p>
            </div>
            <CompletionStatusBadge isComplete={isComplete} onMarkDone={handleMarkDone} />
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.totalSharesCard}>
              <label className={styles.totalSharesLabel}>Total Authorized Shares</label>
              <input
                type="number"
                className={styles.totalSharesInput}
                value={totalAuthorizedShares || ''}
                onChange={(e) => setTotalAuthorizedShares(Number(e.target.value) || 0)}
                min={1}
                step={100000}
              />
            </div>

            <section className={styles.chartSection}>
              <h3 className={styles.chartTitle}>Ownership distribution</h3>
              <div className={styles.barTrack}>
                {withPct.map((s) => (
                  <div
                    key={s.id}
                    className={styles.barSegment}
                    style={{
                      width: `${s.pct * barScale}%`,
                      backgroundColor: BAR_COLORS[s.type],
                    }}
                    title={`${s.name}: ${s.pct.toFixed(1)}%`}
                  />
                ))}
              </div>
              <div className={styles.legend}>
                {withPct.map((s) => (
                  <span key={s.id} className={styles.legendItem}>
                    <span className={styles.legendDot} style={{ backgroundColor: BAR_COLORS[s.type] }} />
                    {s.name}: {s.pct.toFixed(1)}%
                  </span>
                ))}
              </div>
            </section>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.thName}>Shareholder</th>
                    <th className={styles.thType}>Type</th>
                    <th className={styles.thNum}>Shares</th>
                    <th className={styles.thNum}>%</th>
                    <th className={styles.thVesting}>Vesting</th>
                    <th className={styles.thAction} aria-label="Remove" />
                  </tr>
                </thead>
                <tbody>
                  {withPct.map((s) => (
                    <tr key={s.id} className={styles.tr}>
                      <td className={styles.tdName}>
                        <input type="text" className={styles.inputText} value={s.name} onChange={(e) => updateShareholder(s.id, 'name', e.target.value)} placeholder="Name" />
                      </td>
                      <td className={styles.tdType}>
                        <select className={styles.selectType} value={s.type} onChange={(e) => updateShareholder(s.id, 'type', e.target.value)} data-type={s.type}>
                          {SHAREHOLDER_TYPES.map((t) => (
                            <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                          ))}
                        </select>
                      </td>
                      <td className={styles.tdNum}>
                        <input type="number" className={styles.inputNum} value={s.shares || ''} onChange={(e) => updateShareholder(s.id, 'shares', e.target.value)} min={0} step={1000} />
                      </td>
                      <td className={styles.tdNum}>
                        <input type="number" className={styles.inputNum} value={s.pct.toFixed(1)} onChange={(e) => setSharesFromPct(s.id, Number(e.target.value) || 0)} min={0} max={100} step={0.1} />
                      </td>
                      <td className={styles.tdVesting}>
                        <input type="text" className={styles.inputText} value={s.vesting} onChange={(e) => updateShareholder(s.id, 'vesting', e.target.value)} placeholder="e.g. 4yr/1yr cliff" />
                      </td>
                      <td className={styles.tdAction}>
                        <button type="button" className={styles.removeBtn} onClick={() => removeShareholder(s.id)} aria-label="Remove">×</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className={styles.totalRow}>
                    <td className={styles.tdName}>TOTAL</td>
                    <td className={styles.tdType} />
                    <td className={styles.tdNum}>{totalShares.toLocaleString()}</td>
                    <td className={styles.tdNum}>{totalPct.toFixed(1)}%</td>
                    <td className={styles.tdVesting} />
                    <td className={styles.tdAction} />
                  </tr>
                </tfoot>
              </table>
            </div>
            <button type="button" className={styles.addBtn} onClick={addShareholder}>+ Add Shareholder</button>

            <section className={styles.notesSection}>
              <h3 className={styles.notesTitle}>Cap Table Notes</h3>
              <textarea className={styles.notesTextarea} value={capTableNotes} onChange={(e) => setCapTableNotes(e.target.value)} placeholder="e.g. SAFE for angels. 60/40 founder split. ESOP 10% reserved." rows={4} />
            </section>

            {capTableNotesAI && (
              <section className={styles.insightSection}>
                <h3 className={styles.insightTitle}>Insights</h3>
                <p className={styles.insightText}>{capTableNotesAI}</p>
              </section>
            )}

            <div className={styles.autoOutput}>
              <div className={styles.autoOutputHeader}>
                <h3 className={styles.autoOutputTitle}>✦ Auto-generated Output</h3>
                <p className={styles.autoOutputTitleAr}>Cap Table · جدول الملكية</p>
              </div>
              <div className={styles.summaryBox}>
                <p className={styles.summaryText}>{capTableSummary || `${shareholders.length} shareholders. Total: ${totalShares.toLocaleString()} shares (${totalPct.toFixed(1)}%).`}</p>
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
              <p className={styles.guideText}>Your Cap Table tracks who owns what percentage of your company. Every founder, investor, and employee pool share is recorded here. Get this wrong and you&apos;ll have legal nightmares.</p>
              <p className={styles.guideTextAr}>جدول الملكية يتتبع من يملك أي نسبة من شركتك.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Add all shareholders (founders, investors, ESOP)</li>
                <li>Enter shares or percentage for each</li>
                <li>Review ownership pie/chart</li>
                <li>Model dilution for next round</li>
              </ol>
            </div>
            <div className={styles.exampleBlock}>
              <h4 className={styles.exampleTitle}>EXAMPLE</h4>
              <pre className={styles.examplePre}>{`{"totalShares":10000000,"shareholders":[
  {"name":"Founder 1 (CEO)","shares":6000000,"type":"founder","vesting":"4yr cliff"},
  {"name":"ESOP Pool","shares":1000000,"type":"esop","vesting":"Varies"}
]}`}</pre>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Always model your cap table BEFORE talking to investors. Know exactly what ownership looks like post-round. A 20% dilution on paper looks very different when you see the actual numbers.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>Pre-filled sample data. Edit shares or % to see the chart and totals update. Use Generate with AI for summary and insights.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
