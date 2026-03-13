import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import layoutStyles from './CommandCenter.module.css'
import styles from './PitchDeckOutline.module.css'

const STORAGE_KEY = 'aurora-pitch-deck-outline'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const SLIDES: { id: string; titleEn: string; titleAr: string; descEn: string; descAr: string; limit: number }[] = [
  { id: 'slide1Cover', titleEn: 'Cover', titleAr: 'الغلاف', descEn: 'Company name, tagline, your name & title.', descAr: 'اسم الشركة، شعار، اسمك ومنصبك.', limit: 300 },
  { id: 'slide2Problem', titleEn: 'Problem', titleAr: 'المشكلة', descEn: 'What pain point are you solving? Make it visceral.', descAr: 'أي نقطة ألم تحلها؟ اجعلها ملموسة.', limit: 400 },
  { id: 'slide3Solution', titleEn: 'Solution', titleAr: 'الحل', descEn: 'Your solution in one compelling slide. What + How + Why different.', descAr: 'حلك في شريحة واحدة مقنعة.', limit: 400 },
  { id: 'slide4Market', titleEn: 'Market Size', titleAr: 'حجم السوق', descEn: 'TAM, SAM, SOM with clear logic.', descAr: 'TAM و SAM و SOM بمنطق واضح.', limit: 400 },
  { id: 'slide5Traction', titleEn: 'Traction', titleAr: 'الجذب', descEn: 'Your best metrics. Revenue, users, growth rate, engagement.', descAr: 'أفضل مقاييسك. الإيرادات، المستخدمين، معدل النمو.', limit: 400 },
  { id: 'slide6Product', titleEn: 'Product / Demo', titleAr: 'المنتج', descEn: 'Key product screenshots or features that show, not tell.', descAr: 'لقطات شاشة أو ميزات رئيسية.', limit: 400 },
  { id: 'slide7BusinessModel', titleEn: 'Business Model', titleAr: 'نموذج العمل', descEn: 'How do you make money? Unit economics.', descAr: 'كيف تجني المال؟ اقتصاديات الوحدة.', limit: 400 },
  { id: 'slide8Team', titleEn: 'Team', titleAr: 'الفريق', descEn: "Why is YOUR team uniquely qualified to win?", descAr: 'لماذا فريقك مؤهل بشكل فريد للفوز؟', limit: 400 },
  { id: 'slide9Ask', titleEn: 'The Ask', titleAr: 'الطلب', descEn: "How much you're raising, what you'll use it for, and milestones.", descAr: 'كم تجمع، كيف ستستخدمها، وما المعالم.', limit: 400 },
  { id: 'slide10Vision', titleEn: 'Vision', titleAr: 'الرؤية', descEn: 'The big picture — where does this go in 5 years?', descAr: 'الصورة الكبيرة — أين يذهب هذا خلال 5 سنوات؟', limit: 400 },
]

type SlideState = Record<string, string>

function loadStored(): Partial<SlideState> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

export function PitchDeckOutline() {
  const startup = useStartupContext()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [contextInput, setContextInput] = useState('')
  const [slides, setSlides] = useState<SlideState>(() => {
    const stored = loadStored()
    const out: SlideState = {}
    SLIDES.forEach((s) => { const v = stored[s.id]; out[s.id] = typeof v === 'string' ? v : '' })
    return out
  })
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)

  useEffect(() => {
    const stored = loadStored()
    SLIDES.forEach((s) => {
      const v = stored[s.id]; if (v != null && typeof v === 'string') setSlides((prev) => ({ ...prev, [s.id]: v }))
    })
  }, [])

  const save = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(slides))
    } catch (_) {}
  }, [slides])

  useEffect(() => {
    save()
  }, [save])

  const handleDelete = useCallback(() => {
    if (!window.confirm('Clear all slide content? This cannot be undone.')) return
    const empty: SlideState = {}
    SLIDES.forEach((s) => { empty[s.id] = '' })
    setSlides(empty)
    setContextInput('')
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch (_) {}
  }, [])

  const handleGenerateAI = useCallback(async () => {
    const input = contextInput.trim()
    if (!input) return
    setAiError(null)
    setAiLoading(true)
    try {
      const sections = await generateFoundationTool('pitch-deck-outline', startup.toPayload(), input)
      const next: SlideState = { ...slides }
      sections.forEach((s) => {
        if (s.id && next.hasOwnProperty(s.id)) next[s.id] = (s.content || '').slice(0, SLIDES.find((x) => x.id === s.id)?.limit ?? 400)
      })
      setSlides(next)
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'AI generation failed')
    } finally {
      setAiLoading(false)
    }
  }, [contextInput, startup, slides])

  const copyToClipboard = useCallback((text: string) => {
    if (!text) return
    navigator.clipboard.writeText(text).catch(() => {})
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
            <span>Pitch Deck Outline</span>
          </nav>
          <Link to="/demo/financials" className={styles.backLink} aria-label="Back to Financials">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📑</span>
            <div>
              <h1 className={styles.pageTitle}>Pitch Deck Outline</h1>
              <p className={styles.pageTitleAr}>هيكل الـ Pitch Deck</p>
              <p className={styles.pageDesc}>One input below — AI generates all 10 slides (cover, problem, solution, market, traction, product, business model, team, ask, vision). Auto-saved.</p>
            </div>
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.oneInputSection}>
              <label className={styles.oneInputLabel}>Describe your startup / pitch</label>
              <p className={styles.oneInputHint}>الشركة، المشكلة، الحل، السوق، الإنجازات، المنتج، نموذج العمل، الفريق، المبلغ المطلوب، الرؤية — اكتب بأي ترتيب، الـ AI يبني الـ 10 شرائح ويحفظها تلقائياً.</p>
              <textarea className={styles.oneInputTextarea} value={contextInput} onChange={(e) => setContextInput(e.target.value)} placeholder="e.g. B2B SaaS for MENA founders. Problem: 200+ hours on 10+ tools, no Arabic. Solution: 47 guided tools, bilingual. Raising $500K seed. Team: 13yr growth, 5 books." rows={5} />
              <div className={styles.oneInputActions}>
                <button type="button" className={styles.generateAllBtn} onClick={handleGenerateAI} disabled={aiLoading || !contextInput.trim()}>
                  {aiLoading ? 'Generating…' : 'Generate full deck with AI ✦'}
                </button>
                {Object.values(slides).some((v) => (v ?? '').length > 0) && (
                  <span className={styles.savedBadge}>Saved</span>
                )}
                <button type="button" className={styles.deleteBtn} onClick={handleDelete} title="Clear all slides">Delete</button>
              </div>
            </div>

            <div className={styles.outputSection}>
              <h2 className={styles.outputSectionTitle}>AI-generated deck (10 slides)</h2>
              <p className={styles.outputSectionTitleAr}>شرائح الـ Pitch (معتمدة على الذكاء الاصطناعي)</p>
              {!Object.values(slides).some((v) => (v ?? '').length > 0) ? (
                <p className={styles.outputEmpty}>Generate a deck above to see all 10 slides here. They will auto-save.</p>
              ) : (
                SLIDES.map((slide, idx) => (
                  <section key={slide.id} className={styles.slideCard}>
                    <div className={styles.slideCardHeader}>
                      <h3 className={styles.slideTitle}>Slide {idx + 1}: {slide.titleEn}</h3>
                      <button type="button" className={styles.copyBtn} onClick={() => copyToClipboard(slides[slide.id] ?? '')} title="Copy">Copy</button>
                    </div>
                    <p className={styles.slideTitleAr}>{slide.titleAr}</p>
                    <div className={styles.slideContent}>{slides[slide.id] || '—'}</div>
                    <div className={styles.charCount}>{(slides[slide.id] ?? '').length}/{slide.limit}</div>
                  </section>
                ))
              )}
            </div>
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Your pitch deck is a 10-slide story that makes investors want to give you money. Every slide answers one question. Together, they build an irresistible narrative.</p>
              <p className={styles.guideTextAr}>عرض المستثمرين قصة من 10 شرائح تجعل المستثمرين يريدون تمويلك.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO USE</h4>
              <ol className={styles.guideList}>
                <li>Write your startup / pitch in one box (company, problem, solution, market, team, ask — any order)</li>
                <li>Click &quot;Generate full deck with AI&quot;</li>
                <li>AI fills all 10 slides; result is saved automatically</li>
              </ol>
            </div>
            <div className={styles.exampleBlock}>
              <h4 className={styles.exampleTitle}>EXAMPLE</h4>
              <div className={styles.exampleSlides}>
                <p><strong>Slide 1:</strong> &quot;StartupKit Pro — The Operating System for MENA Founders. Mahmoud Omar — Founder &amp; CEO. Seed Round | March 2026&quot;</p>
                <p><strong>Slide 2:</strong> &quot;MENA founders waste 200+ hours planning across 10+ tools. No Arabic options. No guidance. Zero regional context.&quot;</p>
                <p><strong>Slide 5:</strong> &quot;2.1K users, $2.3K MRR (15% MoM), NPS 45, 40% activation, partnered with Flat6Labs.&quot;</p>
                <p><strong>Slide 9:</strong> &quot;Raising $500K SAFE ($5M cap). 40% product, 30% growth, 20% ops. 18mo → 15K users, $15K MRR.&quot;</p>
              </div>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>The #1 mistake in pitch decks: too many words. Each slide should have ONE idea and no more than 6 bullet points. If investors are reading, they&apos;re not listening to you. The deck supports your story — it doesn&apos;t replace it.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
