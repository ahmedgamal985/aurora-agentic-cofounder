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
import styles from './KPIDashboard.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

interface FunnelData {
  visitors?: number
  signups?: number
  activated?: number
  retained?: number
  paying?: number
  referrers?: number
}

function parseFunnelData(raw: string): FunnelData {
  try {
    const o = JSON.parse(raw || '{}')
    return {
      visitors: Number(o.visitors) || 0,
      signups: Number(o.signups) || 0,
      activated: Number(o.activated) || 0,
      retained: Number(o.retained) || 0,
      paying: Number(o.paying) || 0,
      referrers: Number(o.referrers) || 0,
    }
  } catch {
    return {}
  }
}

function formatNum(n: number): string {
  if (n >= 1000) return n.toLocaleString()
  return String(n)
}

function displayNum(n: number): string {
  return n > 0 ? formatNum(n) : '—'
}

const INITIAL_VALUES: Record<string, string> = {}

export function KPIDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('kpi-dashboard', INITIAL_VALUES)

  const funnel = useMemo(() => parseFunnelData(values.funnelData ?? ''), [values.funnelData])
  const northStarCurrent = useMemo(() => parseInt(String(values.northStarCurrent || '0').replace(/\D/g, ''), 10) || 0, [values.northStarCurrent])
  const northStarTarget = useMemo(() => parseInt(String(values.northStarTarget || '0').replace(/\D/g, ''), 10) || 0, [values.northStarTarget])
  const northStarPct = northStarTarget > 0 ? Math.min(100, Math.round((northStarCurrent / northStarTarget) * 100)) : 0

  const funnelWithRates = useMemo(() => {
    const v = funnel.visitors || 0
    const s = funnel.signups || 0
    const a = funnel.activated || 0
    const r = funnel.retained || 0
    const p = funnel.paying || 0
    const ref = funnel.referrers || 0
    return [
      { key: 'visitors', label: 'Visitors', icon: '👀', value: v, rate: null as number | null },
      { key: 'signups', label: 'Signups', icon: '✍️', value: s, rate: v > 0 ? (s / v) * 100 : null },
      { key: 'activated', label: 'Activated', icon: '⚡', value: a, rate: s > 0 ? (a / s) * 100 : null },
      { key: 'retained', label: 'Retained', icon: '🔄', value: r, rate: a > 0 ? (r / a) * 100 : null },
      { key: 'paying', label: 'Paying', icon: '💰', value: p, rate: r > 0 ? (p / r) * 100 : null },
      { key: 'referrers', label: 'Referrers', icon: '📣', value: ref, rate: p > 0 ? (ref / p) * 100 : null },
    ]
  }, [funnel])

  const overallConversion = useMemo(() => {
    const v = funnel.visitors || 0
    const p = funnel.paying || 0
    return v > 0 ? (p / v) * 100 : 0
  }, [funnel])

  const hasFunnelData = (funnel.visitors ?? 0) > 0
  const hasNorthStarData = northStarCurrent > 0 || northStarTarget > 0

  const hasContent =
    (values.funnelData ?? '').trim().length > 0 ||
    (values.northStarDef ?? '').trim().length > 0 ||
    (values.weeklyNotes ?? '').trim().length > 0 ||
    (values.funnelSummary ?? '').trim().length > 0

  const copySummary = () => {
    const s = (values.funnelSummary ?? '').trim()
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
            <span>KPI Dashboard</span>
          </nav>
          <Link to="/demo/grow" className={styles.backLink} aria-label="Back to Grow">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📊</span>
            <div>
              <h1 className={styles.pageTitle}>KPI Dashboard</h1>
              <p className={styles.pageTitleAr}>لوحة الـ KPIs</p>
              <p className={styles.pageDesc}>Map your AARRR funnel with auto-calculated conversion rates between stages. One question below; AI generates funnel numbers, North Star metric, weekly notes, and summary.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="kpi-dashboard" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                {(values.northStarDef ?? '').trim() && (
                  <div className={styles.card}>
                    <h3 className={styles.cardTitle}>⭐ North Star Metric</h3>
                    <p className={styles.northStarDef}>{(values.northStarDef ?? '').trim()}</p>
                    <div className={styles.northStarRow}>
                      <div className={styles.northStarCol}>
                        <span className={styles.northStarLabel}>Current</span>
                        <span className={hasNorthStarData ? styles.northStarValue : `${styles.northStarValue} ${styles.placeholderValue}`}>
                          {hasNorthStarData ? northStarCurrent.toLocaleString() : '—'}
                        </span>
                      </div>
                      <span className={styles.northStarArrow}>→</span>
                      <div className={styles.northStarCol}>
                        <span className={styles.northStarLabel}>Target</span>
                        <span className={hasNorthStarData ? styles.northStarValue : `${styles.northStarValue} ${styles.placeholderValue}`}>
                          {hasNorthStarData ? northStarTarget.toLocaleString() : '—'}
                        </span>
                      </div>
                    </div>
                    {hasNorthStarData && (
                      <>
                        <div className={styles.progressWrap}>
                          <div className={styles.progressBar} style={{ width: `${northStarPct}%` }} />
                        </div>
                        <span className={styles.progressPct}>{northStarPct}%</span>
                      </>
                    )}
                    {!hasNorthStarData && (
                      <p className={styles.placeholderHint}>No numbers set. Add your North Star current and target in the input below, then regenerate.</p>
                    )}
                  </div>
                )}

                <div className={styles.card}>
                  <h3 className={styles.cardTitle}>📊 AARRR Funnel</h3>
                  {!hasFunnelData && (
                    <p className={styles.placeholderHint}>No funnel numbers yet. Add your real visitors, signups, activated, etc. in the input below, then press Regenerate with AI to see your conversion rates.</p>
                  )}
                  <div className={styles.funnelList}>
                    {funnelWithRates.map((stage, i) => (
                      <div key={stage.key} className={styles.funnelRow}>
                        {i > 0 && (
                          <div className={styles.funnelRate}>
                            ↓ {stage.rate != null ? `${Math.round(stage.rate)}%` : '—'}
                          </div>
                        )}
                        <div className={styles.funnelStage}>
                          <span className={styles.funnelIcon}>{stage.icon}</span>
                          <span className={styles.funnelLabel}>{stage.label}</span>
                          <span className={stage.value > 0 ? styles.funnelValue : `${styles.funnelValue} ${styles.placeholderValue}`}>
                            {displayNum(stage.value)}
                          </span>
                          <span className={stage.value > 0 ? styles.funnelRef : `${styles.funnelRef} ${styles.placeholderValue}`}>
                            {displayNum(stage.value)}
                          </span>
                        </div>
                        <div className={styles.funnelBarWrap}>
                          <div
                            className={styles.funnelBar}
                            style={{
                              width: funnel.visitors ? `${Math.max(2, (stage.value / funnel.visitors) * 100)}%` : '0%',
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  {hasFunnelData ? (
                    <p className={styles.overallConversion}>
                      Overall: {overallConversion.toFixed(1)}% visitor → paying conversion
                    </p>
                  ) : (
                    <p className={styles.overallConversionPlaceholder}>
                      Overall: — Add your numbers to see visitor → paying conversion
                    </p>
                  )}
                </div>

                {(values.weeklyNotes ?? '').trim() && (
                  <div className={styles.card}>
                    <h3 className={styles.cardTitle}>📝 Weekly Review Notes</h3>
                    <p className={styles.weekLabel}>Week of Feb 10:</p>
                    <div className={styles.weeklyNotes}>
                      {(values.weeklyNotes ?? '')
                        .trim()
                        .split(/\n+/)
                        .filter((line) => line.trim())
                        .map((line, idx) => (
                          <p key={idx} className={styles.noteLine}>
                            {line.trim()}
                          </p>
                        ))}
                    </div>
                  </div>
                )}

                <div className={styles.autoOutput}>
                  <div className={styles.autoOutputHeader}>
                    <h3 className={styles.autoOutputTitle}>✦ Auto-generated Output</h3>
                    <p className={styles.autoOutputTitleAr}>Funnel Summary · ملخص القمع</p>
                  </div>
                  <div className={styles.summaryBox}>
                    <p className={styles.summaryText}>{(values.funnelSummary ?? '').trim() || '—'}</p>
                    <button type="button" className={styles.copyBtn} onClick={copySummary} disabled={!(values.funnelSummary ?? '').trim()}>
                      Copy
                    </button>
                  </div>
                </div>

                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="kpi-dashboard" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>

                {hasContent && (
                  <div className={styles.clearFooter}>
                    <button type="button" className={styles.clearBtn} onClick={clearSaved}>
                      Delete dashboard data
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
              <p className={styles.guideText}>The KPI Dashboard maps your AARRR pirate metrics funnel — Acquisition → Activation → Retention → Revenue → Referral — with auto-calculated conversion rates between each stage. This gives you a clear picture of where users drop off.</p>
              <p className={styles.guideTextAr}>لوحة المقاييس ترسم قمع AARRR مع حساب تلقائي لمعدلات التحويل بين كل مرحلة.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Enter your weekly/monthly numbers for each funnel stage</li>
                <li>Review auto-calculated conversion rates between stages</li>
                <li>Define your North Star metric with current and target values</li>
                <li>Note weekly observations and action items</li>
              </ol>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>EXAMPLE</h4>
              <p className={styles.exampleLabel}>funnelData</p>
              <p className={styles.exampleText}>{'{"visitors":10000,"signups":800,"activated":320,"retained":160,"paying":48,"referrers":12}'}</p>
              <p className={styles.exampleLabel}>northStarDef</p>
              <p className={styles.exampleText}>Weekly Active Tool Completions</p>
              <p className={styles.exampleLabel}>northStarCurrent / northStarTarget</p>
              <p className={styles.exampleText}>340 / 1000</p>
              <p className={styles.exampleLabel}>weeklyNotes</p>
              <p className={styles.exampleText}>Activation rate strong at 40%. Retention is the bottleneck — only 50% of activated users stick to W2. Focus: engagement loops.</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Your biggest conversion drop = your biggest growth opportunity. A 10% improvement at your weakest stage often beats a 30% improvement elsewhere.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>Set your context on the Command Center and describe your funnel or North Star in one line; AI generates the full dashboard.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
