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
import styles from './BrandIdentity.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const DISPLAY_SECTIONS = [
  { id: 'brandPersonality', title: 'Brand Personality (3-5 Traits)', titleAr: 'شخصية العلامة' },
  { id: 'brandVoice', title: 'Brand Voice', titleAr: 'صوت العلامة' },
  { id: 'visualIdentity', title: 'Visual Identity', titleAr: 'الهوية البصرية' },
  { id: 'logoDescription', title: 'Logo & Mark', titleAr: 'الشعار' },
  { id: 'brandDosAndDonts', title: "Brand Do's & Don'ts", titleAr: 'ما تفعله وما لا تفعله' },
  { id: 'brandInspiration', title: 'Brand Inspiration (3-5)', titleAr: 'الإلهام' },
]

const INITIAL_VALUES: Record<string, string> = {}

export function BrandIdentity() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('brand-identity', INITIAL_VALUES)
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
            <span>Brand Identity</span>
          </nav>
          <Link to="/demo/launch" className={styles.backLink} aria-label="Back to Launch">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>◇</span>
            <div>
              <h1 className={styles.pageTitle}>Brand Identity</h1>
              <p className={styles.pageTitleAr}>هوية البراند</p>
              <p className={styles.pageDesc}>Define your brand&apos;s visual identity, voice, and personality. Answer the question below; AI builds personality traits, voice, visual identity, logo description, do&apos;s &amp; don&apos;ts, and inspiration. Dashboard context is used automatically.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="brand-identity" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                <AiResultCards sections={DISPLAY_SECTIONS} values={values} onClear={clearSaved} />
                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="brand-identity" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>
              </>
            )}
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Brand Identity is how the world recognizes you. Personality + voice + visuals + rules. A strong identity makes every piece of content feel consistent.</p>
              <p className={styles.guideTextAr}>الهوية البصرية هي كيف يتعرف العالم عليك. الشخصية والصوت والبصريات والقواعد.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Define personality traits FIRST — they drive everything</li>
                <li>Voice = how personality sounds in writing</li>
                <li>Visual identity = how personality looks on screen</li>
                <li>Logo should work at favicon size (16×16px)</li>
                <li>Do&apos;s and Don&apos;ts prevent brand dilution</li>
                <li>Inspirations help designers understand your taste</li>
              </ol>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>EXAMPLE</h4>
              <p className={styles.exampleLabel}>brandPersonality</p>
              <p className={styles.exampleText}>1. Expert friend — knowledgeable, never condescending. 2. Action-oriented — pushes to DO. 3. Bilingual native — both languages natural. 4. Slightly irreverent — challenges clichés. 5. Founder-first — serves the builder.</p>
              <p className={styles.exampleLabel}>brandVoice</p>
              <p className={styles.exampleText}>Professional but warm. Short sentences. &apos;You&apos; not &apos;one.&apos; Practical over theoretical. Smart friend energy. Arabic phrases OK in English. Data-driven claims only.</p>
              <p className={styles.exampleLabel}>visualIdentity</p>
              <p className={styles.exampleText}>Colors: Emerald #10B981, Stone #57534e, White #FFF, Amber #F59E0B. Type: Inter headings, IBM Plex Arabic, JetBrains Mono for data. Imagery: Clean UI, minimal, no stock, screenshot-forward.</p>
              <p className={styles.exampleLabel}>logoDescription</p>
              <p className={styles.exampleText}>Wordmark &apos;Aurora Agentic Co-Founder&apos; Inter Bold emerald. Arrow or growth motif. Bilingual wordmark matching weight. Monogram for icons. White or dark backgrounds only.</p>
              <p className={styles.exampleLabel}>brandDosAndDonts</p>
              <p className={styles.exampleText}>DO: &apos;You&apos; language, actionable advice, celebrate founders worldwide, numbers, mix Arabic, real screenshots. DON&apos;T: Jargon, talk down, overnight success, stock photos, walls of text, ignore RTL.</p>
              <p className={styles.exampleLabel}>brandInspiration</p>
              <p className={styles.exampleText}>1. Notion — community + templates + clean UI. 2. Stripe — obsessive documentation. 3. Duolingo — friendly + education. 4. Linear — minimal, fast, opinionated. 5. Vercel — developer-first, global brand.</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Your voice should be recognizable with the logo covered. Can your team write a tweet that sounds like your brand without the style guide open? That&apos;s the test.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>You&apos;re viewing pre-filled data from a sample startup. Set your context on the Command Center and use one question above; AI generates the full Brand Identity.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
