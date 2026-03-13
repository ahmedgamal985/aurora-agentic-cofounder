import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { AiResultCards } from '../components/AiResultCards'
import { ToolInputBlock } from '../components/ToolInputBlock'
import toolLayoutStyles from '../components/AiToolLayout.module.css'
import { useFoundationAI } from '../hooks/useFoundationAI'
import layoutStyles from './CommandCenter.module.css'
import styles from './MVPScope.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const DISPLAY_SECTIONS = [
  { id: 'coreHypothesis', title: 'Core Hypothesis', titleAr: 'الفرضية الأساسية' },
  { id: 'mustHaveFeatures', title: 'Must-Have Features (Max 5)', titleAr: 'الميزات الأساسية (حد أقصى 5)' },
  { id: 'explicitlyOut', title: 'Explicitly NOT in MVP', titleAr: 'ليس في المنتج الأولي' },
  { id: 'validationMetrics', title: 'Validation Metrics (3)', titleAr: 'مقاييس التحقق (3)' },
  { id: 'mvpTimeline', title: 'Build Timeline', titleAr: 'الجدول الزمني' },
  { id: 'buildVsBuy', title: 'Build vs Buy Decisions', titleAr: 'بناء مقابل شراء' },
]

const INITIAL_VALUES: Record<string, string> = {}

export function MVPScope() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('mvp-scope', INITIAL_VALUES)
  const hasContent = DISPLAY_SECTIONS.some((s) => (values[s.id] ?? '').trim().length > 0)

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
              <Link key={s.id} to={s.id === '01' ? '/demo/foundation' : s.id === '02' ? '/demo/plan' : s.id === '03' ? '/demo/launch' : '/demo/grow'} className={s.id === '03' ? layoutStyles.navItemActive : layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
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
            <Link to="/demo/launch" className={styles.breadcrumbLink}>Launch</Link>
            <span className={styles.breadcrumbSep}>/</span>
            <span>MVP Scope</span>
          </nav>
          <Link to="/demo/launch" className={styles.backLink} aria-label="Back to Launch">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📦</span>
            <div>
              <h1 className={styles.pageTitle}>MVP Scope</h1>
              <p className={styles.pageTitleAr}>نطاق المنتج الأولي</p>
              <p className={styles.pageDesc}>Answer the question below. AI builds your full MVP scope: core hypothesis, must-have features (max 5), what’s out, validation metrics, timeline, and build vs buy. Dashboard context is used automatically.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="mvp-scope" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                <AiResultCards sections={DISPLAY_SECTIONS} values={values} onClear={clearSaved} />
                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="mvp-scope" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>
              </>
            )}
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>MVP Scope defines the smallest version of your product that tests your core hypothesis. The goal isn&apos;t a small product — it&apos;s maximum learning with minimum effort.</p>
              <p className={styles.guideTextAr}>نطاق المنتج الأولي يحدد أصغر نسخة من منتجك للتحقق من فرضيتك. الهدف هو التعلم الأقصى بأقل جهد.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Write your core hypothesis FIRST — the MVP exists to test it</li>
                <li>List all features you want, then ruthlessly cut to 5 must-haves</li>
                <li>The &apos;Explicitly NOT in MVP&apos; list prevents scope creep</li>
                <li>Pick 3 validation metrics that directly test the hypothesis</li>
                <li>Set a hard timeline — if MVP takes 6+ months it&apos;s not minimum</li>
                <li>For each feature: build, buy, or skip?</li>
              </ol>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>EXAMPLE</h4>
              <p className={styles.exampleLabel}>coreHypothesis</p>
              <p className={styles.exampleText}>We believe that founders worldwide will pay $49/yr for an Agentic AI Co-Founder because they waste 3-6 months and $10-50K trying to plan without structure.</p>
              <p className={styles.exampleLabel}>mustHaveFeatures</p>
              <p className={styles.exampleText}>1. User auth + startup onboarding (Supabase Auth) 2. 10 core Foundation tools with guided prompts 3. Auto-save with visual completion tracking 4. Auto-generated output summaries per tool 5. Arabic/English language toggle with RTL</p>
              <p className={styles.exampleLabel}>explicitlyOut</p>
              <p className={styles.exampleText}>NOT in MVP: AI advisor, PDF export, team features, mobile app, billing (free beta first), analytics dashboard, admin panel, API, custom domains, white-labeling</p>
              <p className={styles.exampleLabel}>validationMetrics</p>
              <p className={styles.exampleText}>1. Tool completion rate &gt; 40% (4+ of 10 tools in first week) 2. NPS &gt; 30 from first 50 beta users 3. 20%+ say &apos;definitely would pay&apos; in exit survey</p>
              <p className={styles.exampleLabel}>mvpTimeline</p>
              <p className={styles.exampleText}>4-week sprint: Week 1: Auth + schema + first 3 tools (vision, value-prop, problem) Week 2: 7 more tools + auto-save + output engine Week 3: Arabic/English toggle + UI polish + landing page Week 4: 20-user beta + daily bug fixes + feedback</p>
              <p className={styles.exampleLabel}>buildVsBuy</p>
              <p className={styles.exampleText}>BUILD: Tool engine (guided fields → output), progress tracking, bilingual UI. BUY: Supabase (auth+Postgres), Vercel (hosting), Lovable (AI code gen). LATER: Stripe (billing), OpenAI (AI advisor), ConvertKit (email).</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>If your MVP takes more than 4-6 weeks, it&apos;s not minimum. Ship the ugliest version that works, measure behavior, then decide what to build next.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>You&apos;re viewing pre-filled data from a sample startup. Set your context on the Command Center and use one question above; AI generates the full MVP Scope.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
