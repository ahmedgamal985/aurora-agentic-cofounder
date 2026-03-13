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
import styles from './Partnerships.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const DISPLAY_SECTIONS = [
  { id: 'partnerTypes', title: 'Partner Types Needed', titleAr: 'أنواع الشركاء المطلوبين' },
  { id: 'targetPartners', title: 'Target Partners (5-10)', titleAr: 'الشركاء المستهدفون (5-10)' },
  { id: 'valueExchange', title: 'Value Exchange', titleAr: 'تبادل القيمة' },
  { id: 'partnershipModel', title: 'Partnership Model', titleAr: 'نموذج الشراكة' },
  { id: 'outreachPlan', title: 'Outreach Plan', titleAr: 'خطة التواصل' },
  { id: 'partnerMetrics', title: 'Partnership Metrics', titleAr: 'مقاييس الشراكة' },
]

const INITIAL_VALUES: Record<string, string> = {}

export function Partnerships() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('partnerships', INITIAL_VALUES)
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
            <span>Partnerships</span>
          </nav>
          <Link to="/demo/launch" className={styles.backLink} aria-label="Back to Launch">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>🤝</span>
            <div>
              <h1 className={styles.pageTitle}>Partnerships</h1>
              <p className={styles.pageTitleAr}>الشراكات</p>
              <p className={styles.pageDesc}>Partnerships let you leverage other organizations&apos; audiences, credibility, and distribution. Answer the question below; AI builds partner types, target partners, value exchange, partnership model, outreach plan, and metrics. Dashboard context is used automatically.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="partnerships" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                <AiResultCards sections={DISPLAY_SECTIONS} values={values} onClear={clearSaved} />
                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="partnerships" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>
              </>
            )}
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Partnerships let you leverage other organizations&apos; audiences, credibility, and distribution to grow faster than you could alone. The right partnership can 10× your reach overnight. The wrong one wastes months of effort.</p>
              <p className={styles.guideTextAr}>الشراكات تتيح لك الاستفادة من جمهور ومصداقية وتوزيع مؤسسات أخرى للنمو أسرع. الشراكة الصحيحة تضاعف وصولك 10 مرات.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Identify 4-5 types of partners that serve different goals</li>
                <li>List 5-10 SPECIFIC targets — names, not categories</li>
                <li>Define the value exchange — what&apos;s in it for THEM? (Lead with this)</li>
                <li>Structure tiers — not all partners get the same deal</li>
                <li>Plan outreach with warm intros — cold partnership emails rarely work</li>
                <li>Measure each partnership by signups and revenue, not just &apos;vibes&apos;</li>
              </ol>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>EXAMPLE</h4>
              <p className={styles.exampleLabel}>partnerTypes</p>
              <p className={styles.exampleText}>1. Distribution — accelerators/incubators (cohort access). 2. Content — tech influencers, podcasts. 3. Technology — Supabase, Vercel (ecosystem listing). 4. Co-marketing — complementary SaaS (CRM, invoicing). 5. Channel — business consultants serving founders.</p>
              <p className={styles.exampleLabel}>targetPartners</p>
              <p className={styles.exampleText}>1. Flat6Labs — free cohort access | get 200+ founders/batch. 2. KAUST Innovation — branded toolkit | pipeline. 3. Tech YouTuber (100K) — affiliate | video review. 4. Supabase — case study | partner page listing. 5. 500 Global — workshop | cohort distribution. 6. Qoyod (accounting SaaS) — co-marketing | shared users. 7. Sarwa (investing app) — cross-promo | founder audience. 8. Alo.tech podcast — free tool access | podcast feature.</p>
              <p className={styles.exampleLabel}>valueExchange</p>
              <p className={styles.exampleText}>WE GIVE: Free/discounted access, co-branded content, workshop facilitation, case studies, affiliate commissions. WE GET: Distribution to their audience, credibility badges, qualified leads, content exposure, ecosystem positioning.</p>
              <p className={styles.exampleLabel}>partnershipModel</p>
              <p className={styles.exampleText}>Tier 1 — Affiliate: 20% recurring (influencers, consultants). Tier 2 — Co-marketing: Joint content, shared audiences (SaaS). Tier 3 — Distribution: Free cohort access for leads (accelerators). Tier 4 — Strategic: White-label potential (enterprise, later stage).</p>
              <p className={styles.exampleLabel}>outreachPlan</p>
              <p className={styles.exampleText}>Month 1: Research top 10, find warm intros. Month 1-2: LinkedIn warm messages via mutuals. Month 2: Personalized pitch emails (lead with THEIR value). Month 2-3: Follow up, schedule 15-min calls. Month 3: Close first 3 partnerships. Ongoing: 2 new pitches per month.</p>
              <p className={styles.exampleLabel}>partnerMetrics</p>
              <p className={styles.exampleText}>Signups per partner (referral UTMs). Revenue per partner (monthly). Partner satisfaction (quarterly NPS). Content output (pieces/month). Pipeline: Active / Pitched ratio.</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>The best partnerships are asymmetric in effort but symmetric in value. You want a partner where YOUR small effort creates big value for THEM, and their small effort (like one email to their list) creates big value for you. Always lead with what&apos;s in it for them — not you.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>You&apos;re viewing pre-filled data from a sample startup. Set your context on the Command Center and use one question above; AI generates the full Partnerships plan.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
