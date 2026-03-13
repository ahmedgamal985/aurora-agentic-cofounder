import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { ToolInputBlock } from '../components/ToolInputBlock'
import toolLayoutStyles from '../components/AiToolLayout.module.css'
import { useFoundationAI } from '../hooks/useFoundationAI'
import layoutStyles from './CommandCenter.module.css'
import styles from './GrowthExperiments.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

interface Experiment {
  id: string
  hypothesis: string
  channel: string
  metric: string
  status: string
  result?: string
  learning?: string
}

function parseExperiments(raw: string): Experiment[] {
  try {
    const parsed = JSON.parse(raw || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const INITIAL_VALUES: Record<string, string> = {}

export function GrowthExperiments() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, setSection, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('growth-experiments', INITIAL_VALUES)

  const experiments = useMemo(() => parseExperiments(values.experiments ?? ''), [values.experiments])
  const total = experiments.length
  const won = experiments.filter((e) => String(e.status).toLowerCase() === 'won').length
  const winRate = total > 0 ? Math.round((won / total) * 100) : 0

  const updateExperimentStatus = (expId: string, newStatus: string) => {
    const normalized = newStatus.toLowerCase()
    const updated = experiments.map((e) =>
      e.id === expId ? { ...e, status: normalized } : e
    )
    setSection('experiments', JSON.stringify(updated))
  }

  const STATUS_OPTIONS = [
    { value: 'planned', label: 'Planned', icon: '📋' },
    { value: 'running', label: 'Running', icon: '🔄' },
    { value: 'won', label: 'Won', icon: '✓' },
    { value: 'lost', label: 'Lost', icon: '✕' },
  ] as const

  const hasContent =
    (values.sprintFocus ?? '').trim().length > 0 ||
    (values.prioritizationFramework ?? '').trim().length > 0 ||
    (values.experimentsSummary ?? '').trim().length > 0 ||
    experiments.length > 0

  const copySummary = () => {
    const s = (values.experimentsSummary ?? '').trim()
    if (s) navigator.clipboard.writeText(s)
  }

  const getStatusLabel = (status: string) => {
    const s = String(status).toLowerCase()
    if (s === 'won') return { label: 'Won', icon: '✓', className: styles.statusWon }
    if (s === 'lost') return { label: 'Lost', icon: '✕', className: styles.statusLost }
    if (s === 'running') return { label: 'Running', icon: '🔄', className: styles.statusRunning }
    return { label: 'Planned', icon: '📋', className: styles.statusPlanned }
  }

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
              <Link key={s.id} to={s.id === '01' ? '/demo/foundation' : s.id === '02' ? '/demo/plan' : s.id === '03' ? '/demo/launch' : '/demo/grow'} className={s.id === '04' ? layoutStyles.navItemActive : layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
                <span className={layoutStyles.navItemNum}>{s.id}</span>
                <span>{s.title}</span>
                <span className={layoutStyles.navItemAr}>{s.titleAr}</span>
              </Link>
            ))}
          </div>
          <div className={layoutStyles.navGroup}>
            <div className={layoutStyles.navGroupTitle}>MANAGE</div>
            <div className={layoutStyles.navGroupTitleAr}>الإدارة</div>
            <Link to="/demo/financials" className={layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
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
            <Link to="/demo/grow" className={styles.breadcrumbLink}>Grow</Link>
            <span className={styles.breadcrumbSep}>/</span>
            <span>Growth Experiments</span>
          </nav>
          <Link to="/demo/grow" className={styles.backLink} aria-label="Back to Grow">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>🧪</span>
            <div>
              <h1 className={styles.pageTitle}>Growth Experiments</h1>
              <p className={styles.pageTitleAr}>تجارب النمو</p>
              <p className={styles.pageDesc}>Track and prioritize growth experiments with a structured experiment board. One question below; AI builds your sprint focus, experiment list, ICE prioritization, and summary.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="growth-experiments" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                <div className={styles.metricsRow}>
                  <div className={styles.metricCard}>
                    <span className={styles.metricValue}>{total}</span>
                    <span className={styles.metricLabel}>Total</span>
                    <span className={styles.metricHint}>Experiments tracked</span>
                  </div>
                  <div className={styles.metricCardWon}>
                    <span className={styles.metricValue}>{won}</span>
                    <span className={styles.metricLabel}>Won</span>
                    <span className={styles.metricHint}>Status = Won</span>
                  </div>
                  <div className={styles.metricCardRate}>
                    <span className={styles.metricValue}>{winRate}%</span>
                    <span className={styles.metricLabel}>Win Rate</span>
                    <span className={styles.metricHint}>Won ÷ Total</span>
                  </div>
                </div>
                <p className={styles.metricsExplanation}>
                  Total counts all experiments. Won counts those with status <strong>Won</strong>. Win Rate = Won ÷ Total. When you regenerate and the AI sets some experiments to &quot;won&quot; (with results), these numbers update automatically.
                </p>

                {(values.sprintFocus ?? '').trim() && (
                  <div className={styles.card}>
                    <h3 className={styles.cardTitle}>🎯 Sprint Focus</h3>
                    <div className={styles.cardBody}>
                      <p className={styles.cardText}>{(values.sprintFocus ?? '').trim().replace(/\n/g, '\n')}</p>
                    </div>
                  </div>
                )}

                {experiments.length > 0 && (
                  <div className={styles.experimentsList}>
                    {experiments.map((exp) => {
                      const statusInfo = getStatusLabel(exp.status)
                      const currentValue = String(exp.status).toLowerCase()
                      const isRunning = currentValue === 'running'
                      const isWon = currentValue === 'won'
                      const isLost = currentValue === 'lost'
                      const selectValue = isWon || isLost || isRunning ? currentValue : 'planned'
                      return (
                        <div key={exp.id} className={styles.experimentCard}>
                          <div className={styles.experimentMain}>
                            <p className={styles.experimentHypothesis}>{exp.hypothesis}</p>
                            <div className={styles.experimentMeta}>
                              <span className={styles.experimentChannel}>{exp.channel}</span>
                              <span className={styles.experimentMetric}>{exp.metric}</span>
                            </div>
                          </div>
                          <select
                            className={`${styles.statusBadge} ${styles.statusSelect} ${statusInfo.className}`}
                            value={selectValue}
                            onChange={(e) => updateExperimentStatus(exp.id, e.target.value)}
                            aria-label={`Status for experiment ${exp.id}`}
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.icon} {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      )
                    })}
                  </div>
                )}

                <p className={styles.addHint}>Regenerate with a new prompt below to add or change experiments.</p>

                {(values.prioritizationFramework ?? '').trim() && (
                  <div className={styles.card}>
                    <h3 className={styles.cardTitle}>📊 Prioritization Framework</h3>
                    <div className={styles.cardBody}>
                      <p className={styles.cardText}>{(values.prioritizationFramework ?? '').trim().replace(/\n/g, '\n')}</p>
                    </div>
                  </div>
                )}

                <div className={styles.autoOutput}>
                  <div className={styles.autoOutputHeader}>
                    <h3 className={styles.autoOutputTitle}>✦ Auto-generated Output</h3>
                    <p className={styles.autoOutputTitleAr}>Experiments Summary · ملخص التجارب</p>
                  </div>
                  <div className={styles.summaryBox}>
                    <p className={styles.summaryText}>{(values.experimentsSummary ?? '').trim() || '—'}</p>
                    <button type="button" className={styles.copyBtn} onClick={copySummary} disabled={!(values.experimentsSummary ?? '').trim()}>
                      Copy
                    </button>
                  </div>
                </div>

                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="growth-experiments" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>

                {hasContent && (
                  <div className={styles.clearFooter}>
                    <button type="button" className={styles.clearBtn} onClick={clearSaved}>
                      Delete all experiments
                    </button>
                    <span className={styles.clearHint}>Clear saved data and generate again.</span>
                  </div>
                )}
              </>
            )}
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>A Growth Experiment Board tracks all your tests in one place — hypothesis, channel, metric, status, result, and learnings. Systematic experimentation separates fast-growing startups from those guessing.</p>
              <p className={styles.guideTextAr}>لوحة تجارب النمو تتبع جميع اختباراتك في مكان واحد.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Add experiments with a clear hypothesis</li>
                <li>Set the target channel and metric for each</li>
                <li>Track status: Planned → Running → Won/Lost</li>
                <li>Record results and learnings from every experiment</li>
                <li>Use sprint focus to batch related experiments</li>
              </ol>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>EXAMPLE</h4>
              <p className={styles.exampleLabel}>experiments</p>
              <p className={styles.exampleText}>[{'{'} &quot;id&quot;:&quot;1&quot;, &quot;hypothesis&quot;:&quot;Adding social proof increases CVR by 15%&quot;, &quot;channel&quot;:&quot;Website&quot;, &quot;metric&quot;:&quot;Signup CVR&quot;, &quot;status&quot;:&quot;won&quot;, &quot;result&quot;:&quot;+18% CVR&quot;, &quot;learning&quot;:&quot;Testimonials with photos outperform text 3:1&quot; {'}'}, ...]</p>
              <p className={styles.exampleLabel}>sprintFocus</p>
              <p className={styles.exampleText}>Activation improvement — all experiments this sprint focus on getting new users to complete their first tool within 24 hours.</p>
              <p className={styles.exampleLabel}>prioritizationFramework</p>
              <p className={styles.exampleText}>ICE: Impact (1-10) × Confidence (1-10) × Ease (1-10). Minimum ICE of 200 to run. Weekly review every Monday.</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>The goal isn&apos;t to &apos;win&apos; experiments — it&apos;s to learn fast. A lost experiment that teaches you something is more valuable than a won experiment that teaches nothing. Always fill in the &apos;learning&apos; field.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>Set your context on the Command Center and describe your growth experiments or goals in one line; AI generates the full board.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
