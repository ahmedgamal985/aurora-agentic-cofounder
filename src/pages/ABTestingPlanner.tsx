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
import styles from './ABTestingPlanner.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

interface ABTest {
  id: string
  name: string
  hypothesis: string
  variantA: string
  variantB: string
  metric: string
  sampleSize: string
  duration: string
  status: string
  lift?: string
  confidence?: string
}

function parseTests(raw: string): ABTest[] {
  try {
    const parsed = JSON.parse(raw || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function parseLiftPercent(lift: string): number | null {
  if (!lift || typeof lift !== 'string') return null
  const m = lift.replace(/%/g, '').replace(/,/g, '.').match(/-?[\d.]+/)
  return m ? parseFloat(m[0]) : null
}

const INITIAL_VALUES: Record<string, string> = {}

const STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft', icon: '📋' },
  { value: 'running', label: 'Running', icon: '🔄' },
  { value: 'winner-a', label: 'A Won', icon: 'A' },
  { value: 'winner-b', label: 'B Won', icon: 'B' },
  { value: 'no-winner', label: 'No Winner', icon: '✕' },
] as const

export function ABTestingPlanner() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, setSection, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('ab-testing-planner', INITIAL_VALUES)

  const tests = useMemo(() => parseTests(values.tests ?? ''), [values.tests])
  const totalTests = tests.length
  const runningCount = tests.filter((t) => String(t.status).toLowerCase() === 'running').length
  const winsCount = tests.filter(
    (t) => String(t.status).toLowerCase() === 'winner-a' || String(t.status).toLowerCase() === 'winner-b'
  ).length
  const wonWithLift = tests.filter((t) => {
    const s = String(t.status).toLowerCase()
    return (s === 'winner-a' || s === 'winner-b') && (t.lift ?? '').trim()
  })
  const avgLift = useMemo(() => {
    if (wonWithLift.length === 0) return null
    const sum = wonWithLift.reduce((acc, t) => acc + (parseLiftPercent(t.lift ?? '') ?? 0), 0)
    return sum / wonWithLift.length
  }, [wonWithLift])

  const updateTestStatus = (testId: string, newStatus: string) => {
    const normalized = newStatus.toLowerCase()
    const updated = tests.map((t) =>
      t.id === testId ? { ...t, status: normalized } : t
    )
    setSection('tests', JSON.stringify(updated))
  }

  const getStatusInfo = (status: string) => {
    const s = String(status).toLowerCase()
    if (s === 'winner-a') return { label: 'A Won', icon: 'A', className: styles.statusAWon }
    if (s === 'winner-b') return { label: 'B Won', icon: 'B', className: styles.statusBWon }
    if (s === 'no-winner') return { label: 'No Winner', icon: '✕', className: styles.statusNoWinner }
    if (s === 'running') return { label: 'Running', icon: '🔄', className: styles.statusRunning }
    return { label: 'Draft', icon: '📋', className: styles.statusDraft }
  }

  const hasContent =
    tests.length > 0 ||
    (values.testingVelocity ?? '').trim().length > 0 ||
    (values.testingRules ?? '').trim().length > 0 ||
    (values.testingSummary ?? '').trim().length > 0

  const copySummary = () => {
    const s = (values.testingSummary ?? '').trim()
    if (s) navigator.clipboard.writeText(s)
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
            <span>A/B Testing Planner</span>
          </nav>
          <Link to="/demo/grow" className={styles.backLink} aria-label="Back to Grow">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>🧪</span>
            <div>
              <h1 className={styles.pageTitle}>A/B Testing Planner</h1>
              <p className={styles.pageTitleAr}>اختبارات A/B</p>
              <p className={styles.pageDesc}>Plan, track, and learn from A/B tests with structured hypothesis cards. One question below; AI generates tests, velocity, rules, and summary. Change status via dropdown to update the dashboard.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="ab-testing-planner" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                <div className={styles.statsRow}>
                  <div className={styles.statCard}>
                    <span className={styles.statValue}>{totalTests}</span>
                    <span className={styles.statLabel}>Tests</span>
                  </div>
                  <div className={styles.statCardRunning}>
                    <span className={styles.statValue}>{runningCount}</span>
                    <span className={styles.statLabel}>Running</span>
                  </div>
                  <div className={styles.statCardWins}>
                    <span className={styles.statValue}>{winsCount}</span>
                    <span className={styles.statLabel}>Wins</span>
                  </div>
                  <div className={styles.statCardLift}>
                    <span className={styles.statValue}>
                      {avgLift != null ? (avgLift >= 0 ? `+${avgLift.toFixed(1)}%` : `${avgLift.toFixed(1)}%`) : '—'}
                    </span>
                    <span className={styles.statLabel}>Avg Lift</span>
                  </div>
                </div>

                {tests.length > 0 && (
                  <div className={styles.testList}>
                    {tests.map((test) => {
                      const statusInfo = getStatusInfo(test.status)
                      const currentValue = String(test.status).toLowerCase()
                      const selectValue = ['draft', 'running', 'winner-a', 'winner-b', 'no-winner'].includes(currentValue) ? currentValue : 'draft'
                      const isWon = currentValue === 'winner-a' || currentValue === 'winner-b'
                      return (
                        <div key={test.id} className={styles.testCard}>
                          <div className={styles.testCardHeader}>
                            <h3 className={styles.testName}>{test.name}</h3>
                            <select
                              className={`${styles.statusBadge} ${styles.statusSelect} ${statusInfo.className}`}
                              value={selectValue}
                              onChange={(e) => updateTestStatus(test.id, e.target.value)}
                              aria-label={`Status for test ${test.name}`}
                            >
                              {STATUS_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.icon} {opt.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <p className={styles.testHypothesis}>{test.hypothesis}</p>
                          <div className={styles.variantsRow}>
                            <div className={styles.variantA}>
                              <span className={styles.variantLabel}>A Control</span>
                              <span className={styles.variantText}>{test.variantA || '—'}</span>
                            </div>
                            <div className={styles.variantB}>
                              <span className={styles.variantLabel}>B Challenger</span>
                              <span className={styles.variantText}>{test.variantB || '—'}</span>
                            </div>
                          </div>
                          <div className={styles.testMeta}>
                            <span className={styles.testMetric}>{test.metric || '—'}</span>
                            <span className={styles.testSample}>{test.sampleSize || '—'}</span>
                            <span className={styles.testDuration}>{test.duration || '—'}</span>
                          </div>
                          {isWon && (test.lift || test.confidence) && (
                            <div className={styles.testResults}>
                              {test.lift && <span className={styles.lift}>{test.lift}</span>}
                              {test.confidence && <span className={styles.confidence}>{test.confidence}</span>}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}

                <p className={styles.addHint}>Regenerate with a new prompt to add or change tests.</p>

                {(values.testingVelocity ?? '').trim() && (
                  <div className={styles.card}>
                    <h3 className={styles.cardTitle}>⚡ Testing Velocity</h3>
                    <div className={styles.cardBody}>
                      <p className={styles.cardText}>{(values.testingVelocity ?? '').trim().replace(/\n/g, '\n')}</p>
                    </div>
                  </div>
                )}

                {(values.testingRules ?? '').trim() && (
                  <div className={styles.card}>
                    <h3 className={styles.cardTitle}>🔧 Testing Rules</h3>
                    <div className={styles.cardBody}>
                      <p className={styles.cardText}>{(values.testingRules ?? '').trim().replace(/\n/g, '\n')}</p>
                    </div>
                  </div>
                )}

                <div className={styles.autoOutput}>
                  <div className={styles.autoOutputHeader}>
                    <h3 className={styles.autoOutputTitle}>✦ Auto-generated Output</h3>
                    <p className={styles.autoOutputTitleAr}>Testing Summary · ملخص الاختبارات</p>
                  </div>
                  <div className={styles.summaryBox}>
                    <p className={styles.summaryText}>{(values.testingSummary ?? '').trim() || '—'}</p>
                    <button type="button" className={styles.copyBtn} onClick={copySummary} disabled={!(values.testingSummary ?? '').trim()}>
                      Copy
                    </button>
                  </div>
                </div>

                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="ab-testing-planner" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>

                {hasContent && (
                  <div className={styles.clearFooter}>
                    <button type="button" className={styles.clearBtn} onClick={clearSaved}>
                      Delete all tests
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
              <p className={styles.guideText}>An A/B Testing Planner helps you run structured tests with clear hypotheses, variants, and success metrics. Track each test from plan to result, and build a library of learnings.</p>
              <p className={styles.guideTextAr}>مخطّط اختبارات A/B يساعدك على تشغيل اختبارات منظمة بفرضيات ومتغيرات ومقاييس نجاح واضحة.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Create a test with a clear hypothesis</li>
                <li>Define variants A and B and the metric to measure</li>
                <li>Set sample size and duration</li>
                <li>Track status: Draft → Running → A Won / B Won / No Winner</li>
                <li>Record lift percentage and confidence level</li>
              </ol>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>EXAMPLE</h4>
              <p className={styles.exampleLabel}>tests</p>
              <p className={styles.exampleText}>id, name, hypothesis, variantA, variantB, metric, sampleSize, duration, status (draft|running|winner-a|winner-b|no-winner), lift, confidence</p>
              <p className={styles.exampleLabel}>testingVelocity</p>
              <p className={styles.exampleText}>Current: 2 tests/month. Target: 4/month by Q2. Backlog: Onboarding flow, Pricing layout, Email subject lines…</p>
              <p className={styles.exampleLabel}>testingRules</p>
              <p className={styles.exampleText}>Min 500 visitors per variant. Run 2+ weeks. 95% confidence. One variable at a time. Document in Notion. Deploy winner in 48h.</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>The #1 testing mistake: stopping tests too early when you see a winner. Wait for statistical significance (95%+). Early results are often noise that reverts to the mean.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>Set your context on the Command Center and describe what you want to A/B test; AI generates the full planner. Use the status dropdown on each card to update the dashboard.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
