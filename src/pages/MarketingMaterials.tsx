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
import styles from './MarketingMaterials.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const DISPLAY_SECTIONS = [
  { id: 'tagline', title: 'Tagline (Max 10 Words)', titleAr: 'الشعار (حد أقصى 10 كلمات)' },
  { id: 'shortDescription', title: 'Short Description (2 Sentences)', titleAr: 'وصف مختصر (جملتان)' },
  { id: 'longDescription', title: 'Full Marketing Description', titleAr: 'وصف تسويقي كامل' },
  { id: 'keyVisuals', title: 'Visual Assets Needed', titleAr: 'الأصول البصرية المطلوبة' },
  { id: 'socialMediaBio', title: 'Social Media Bio', titleAr: 'السيرة على السوشيال' },
  { id: 'emailSignature', title: 'Email Signature', titleAr: 'توقيع البريد' },
]

const INITIAL_VALUES: Record<string, string> = {}

export function MarketingMaterials() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('marketing-materials', INITIAL_VALUES)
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
            <span>Marketing Materials</span>
          </nav>
          <Link to="/demo/launch" className={styles.backLink} aria-label="Back to Launch">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📣</span>
            <div>
              <h1 className={styles.pageTitle}>Marketing Materials</h1>
              <p className={styles.pageTitleAr}>المواد التسويقية</p>
              <p className={styles.pageDesc}>Answer the question below. AI builds your full marketing kit: tagline, short & long descriptions, visual assets list, social bio, and email signature. Dashboard context is used automatically.</p>
            </div>
            {hasContent && <span className={styles.doneBadge}>Done <span className={styles.doneCheck}>✓</span></span>}
          </div>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            {aiError && <AiErrorBar message={aiError} />}
            {!hasContent ? (
              <ToolInputBlock toolId="marketing-materials" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} />
            ) : (
              <>
                <AiResultCards sections={DISPLAY_SECTIONS} values={values} onClear={clearSaved} />
                <div className={toolLayoutStyles.regenerateWrap}>
                  <ToolInputBlock toolId="marketing-materials" value={toolInput} onChange={setToolInput} onGenerate={handleGenerate} loading={aiLoading} generateLabel="Regenerate with AI" />
                </div>
              </>
            )}
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Marketing Materials are the building blocks of all communications. From tagline to full description, these assets feed your website, social media, Product Hunt, pitch emails, and press.</p>
              <p className={styles.guideTextAr}>المواد التسويقية هي لبنات بناء جميع اتصالاتك.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Start with the long description — it contains all details</li>
                <li>Extract the short description (2 sentences) from the long one</li>
                <li>Distill the tagline LAST — it&apos;s the essence of everything</li>
                <li>List every visual asset you need before hiring a designer</li>
                <li>Write social bios that fit character limits</li>
                <li>Email signature = mini pitch in every email</li>
              </ol>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>EXAMPLE</h4>
              <p className={styles.exampleLabel}>tagline</p>
              <p className={styles.exampleText}>From idea to investor-ready in 30 days.</p>
              <p className={styles.exampleLabel}>shortDescription</p>
              <p className={styles.exampleText}>Aurora Agentic Co-Founder is the first bilingual Agentic AI Co-Founder for founders worldwide. 47 guided tools to take you from idea to investor-ready in 30 days.</p>
              <p className={styles.exampleLabel}>longDescription</p>
              <p className={styles.exampleText}>Aurora Agentic Co-Founder is a bilingual SaaS platform with 47 guided startup tools covering foundation, planning, launch, growth, and financials. Built for founders worldwide who need structured guidance — not blank templates. Each tool provides prompts, auto-generates outputs, and tracks progress. Arabic + English. From $49/yr.</p>
              <p className={styles.exampleLabel}>keyVisuals</p>
              <p className={styles.exampleText}>1. Hero — Dashboard overview (light mode) 2. Tool page — guided fields with prompts 3. Arabic mode — RTL interface 4. Output — auto-generated value proposition 5. Mobile — iPhone mockup 6. Logo pack — light, dark, icon 7. Social banners — Twitter + LinkedIn</p>
              <p className={styles.exampleLabel}>socialMediaBio</p>
              <p className={styles.exampleText}>The first Agentic AI Co-Founder for founders worldwide | 47 guided tools | Idea → Investor-ready in 30 days | Arabic + English | AuroraAgenticCoFounder</p>
              <p className={styles.exampleLabel}>emailSignature</p>
              <p className={styles.exampleText}>Ahmed Gamal | Founder, Aurora Agentic Co-Founder. Your Agentic AI Co-Founder for founders worldwide. 47 tools · Arabic + English · From $49/yr. AuroraAgenticCoFounder | @ahmedgamal</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>Write your tagline LAST — after the long description. The best taglines are distilled from longer copy. Test it: ask 5 people to repeat it from memory 10 min later. If they can, it&apos;s sticky.</p>
            </div>
            <div className={styles.demoMode}>
              <h4 className={styles.demoModeTitle}>✦ DEMO MODE</h4>
              <p>You&apos;re viewing pre-filled data from a sample startup. Set your context on the Command Center and use one question above; AI generates the full Marketing Materials.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
