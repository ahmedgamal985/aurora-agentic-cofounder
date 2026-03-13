import { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'
import layoutStyles from './CommandCenter.module.css'
import styles from './IpStrategy.module.css'

const STORAGE_KEY = 'aurora-tool-data-ip-strategy'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const FIELDS: { id: string; labelEn: string; labelAr: string; descEn: string; limit: number; icon: string }[] = [
  { id: 'ipAssets', labelEn: 'IP Asset Inventory', labelAr: 'جرد أصول الملكية الفكرية', descEn: 'List everything your company owns that has intellectual value. Software, content, data, methods, brand.', limit: 500, icon: '📋' },
  { id: 'trademarks', labelEn: 'Trademark Strategy', labelAr: 'استراتيجية العلامات التجارية', descEn: 'What names, logos, and slogans should you trademark? Where? Timeline and budget.', limit: 400, icon: '®' },
  { id: 'patents', labelEn: 'Patent Potential', labelAr: 'إمكانية براءات الاختراع', descEn: 'Do you have any patentable methods, algorithms, or processes? Is it worth pursuing?', limit: 400, icon: '📜' },
  { id: 'tradeSecrets', labelEn: 'Trade Secrets', labelAr: 'الأسرار التجارية', descEn: 'What proprietary information gives you a competitive edge? How do you protect it?', limit: 400, icon: '🔒' },
  { id: 'openSourceStrategy', labelEn: 'Open Source vs. Proprietary', labelAr: 'مفتوح المصدر مقابل مملوك', descEn: 'What should you open-source for community/growth, and what must stay proprietary?', limit: 500, icon: '⚖' },
  { id: 'ipTimeline', labelEn: 'IP Protection Timeline & Budget', labelAr: 'الجدول الزمني والميزانية لحماية الملكية الفكرية', descEn: "When will you take each IP protection action? What's the budget?", limit: 400, icon: '📅' },
]

type FormState = Record<string, string>

function loadStored(): Partial<FormState> {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

export function IpStrategy() {
  const startup = useStartupContext()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [contextInput, setContextInput] = useState('')
  const [form, setForm] = useState<FormState>(() => {
    const stored = loadStored()
    const out: FormState = {}
    FIELDS.forEach((f) => { const v = stored[f.id]; out[f.id] = typeof v === 'string' ? v : '' })
    return out
  })
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)
  const [cardsRevealed, setCardsRevealed] = useState(false)

  useEffect(() => {
    const stored = loadStored()
    FIELDS.forEach((f) => {
      const v = stored[f.id]; if (v != null && typeof v === 'string') setForm((prev) => ({ ...prev, [f.id]: v }))
    })
  }, [])

  const save = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form))
    } catch (_) {}
  }, [form])

  useEffect(() => { save() }, [save])

  const handleGenerateAI = useCallback(async () => {
    setAiError(null)
    setAiLoading(true)
    setCardsRevealed(false)
    try {
      const sections = await generateFoundationTool('ip-strategy', startup.toPayload(), contextInput.trim() || undefined)
      const next: FormState = { ...form }
      sections.forEach((s) => {
        if (s.id && next.hasOwnProperty(s.id)) {
          const f = FIELDS.find((x) => x.id === s.id)
          next[s.id] = (s.content || '').slice(0, f?.limit ?? 500)
        }
      })
      setForm(next)
      requestAnimationFrame(() => setCardsRevealed(true))
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'AI generation failed')
    } finally {
      setAiLoading(false)
    }
  }, [contextInput, form, startup])

  useEffect(() => {
    if (Object.values(form).some((v) => (v ?? '').length > 0) && !cardsRevealed && !aiLoading) {
      setCardsRevealed(true)
    }
  }, [form, cardsRevealed, aiLoading])

  const handleDelete = useCallback(() => {
    if (!window.confirm('Clear all IP Strategy content? This cannot be undone.')) return
    const empty: FormState = {}
    FIELDS.forEach((f) => { empty[f.id] = '' })
    setForm(empty)
    setContextInput('')
    setCardsRevealed(false)
    try { localStorage.removeItem(STORAGE_KEY) } catch (_) {}
  }, [])

  const copyToClipboard = useCallback((text: string) => {
    if (!text) return
    navigator.clipboard.writeText(text).catch(() => {})
  }, [])

  const hasContent = Object.values(form).some((v) => (v ?? '').length > 0)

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
              <Link key={s.id} to={s.id === '01' ? '/demo/foundation' : s.id === '02' ? '/demo/plan' : s.id === '03' ? '/demo/launch' : '/demo/grow'} className={s.id === '02' ? layoutStyles.navItemActive : layoutStyles.navItem} onClick={() => setSidebarOpen(false)}>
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
            <Link to="/demo/plan" className={styles.breadcrumbLink}>Plan</Link>
            <span className={styles.breadcrumbSep}>/</span>
            <span>IP Strategy</span>
          </nav>
          <Link to="/demo/plan" className={styles.backLink} aria-label="Back to Plan">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>©️</span>
            <div>
              <h1 className={styles.pageTitle}>IP Strategy</h1>
              <p className={styles.pageTitleAr}>حماية الملكية الفكرية</p>
              <p className={styles.pageDesc}>One input below — AI builds IP Asset Inventory, Trademark Strategy, Patent Potential, Trade Secrets, Open Source vs. Proprietary, Timeline & Budget. Auto-saved. Interactive cards.</p>
            </div>
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.oneInputSection}>
              <label className={styles.oneInputLabel}>Describe your startup and IP situation</label>
              <p className={styles.oneInputHint}>ما تملكه من برمجيات، علامة تجارية، أسرار تجارية، نية براءات أو مفتوح المصدر — اكتب بأي تفاصيل، الـ AI يبني استراتيجية IP كاملة ويحفظ تلقائياً.</p>
              <textarea className={styles.oneInputTextarea} value={contextInput} onChange={(e) => setContextInput(e.target.value)} placeholder="e.g. B2B SaaS, brand name Nüwa. Registered trademark in Saudi. No patents planned. Core methodology and prompts are trade secrets. Plan to open-source docs and basic templates." rows={5} />
              <div className={styles.oneInputActions}>
                <button type="button" className={styles.generateAllBtn} onClick={handleGenerateAI} disabled={aiLoading}>
                  {aiLoading ? 'Generating…' : 'Generate full IP Strategy with AI ✦'}
                </button>
                {hasContent && <span className={styles.savedBadge}>Saved</span>}
                <button type="button" className={styles.deleteBtn} onClick={handleDelete} title="Clear all">Delete</button>
              </div>
            </div>

            <div className={styles.outputSection}>
              <h2 className={styles.outputSectionTitle}>AI-generated IP Strategy</h2>
              <p className={styles.outputSectionTitleAr}>استراتيجية الملكية الفكرية (معتمد على الذكاء الاصطناعي)</p>
              {!hasContent ? (
                <p className={styles.outputEmpty}>Generate above to see IP Asset Inventory, Trademarks, Patents, Trade Secrets, Open Source vs. Proprietary, and Timeline & Budget. Result will auto-save and cards will animate in.</p>
              ) : (
                <div className={styles.cardsStack}>
                  {FIELDS.map((f, i) => (
                    <section
                      key={f.id}
                      className={`${styles.fieldCard} ${cardsRevealed ? styles.fieldCardRevealed : ''}`}
                      style={{ animationDelay: cardsRevealed ? `${i * 80}ms` : undefined }}
                    >
                      <div className={styles.fieldCardHeader}>
                        <h3 className={styles.fieldTitle}><span className={styles.fieldIcon}>{f.icon}</span> {f.labelEn}</h3>
                        <button type="button" className={styles.copyBtn} onClick={() => copyToClipboard(form[f.id] ?? '')} title="Copy">Copy</button>
                      </div>
                      <p className={styles.fieldTitleAr}>{f.labelAr}</p>
                      <p className={styles.fieldDesc}>{f.descEn}</p>
                      <div className={styles.fieldContent}>{form[f.id] || '—'}</div>
                      <div className={styles.charCount}>{(form[f.id] ?? '').length}/{f.limit}</div>
                    </section>
                  ))}
                </div>
              )}
            </div>
          </div>

          <aside className={styles.guideSidebar}>
            <h3 className={styles.guideTitle}>GUIDE</h3>
            <p className={styles.guideTitleAr}>دليل</p>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>WHAT IS THIS?</h4>
              <p className={styles.guideText}>Your IP Strategy protects what makes your startup valuable. For most software startups, trademarks and trade secrets matter more than patents. The goal isn&apos;t to create a legal fortress — it&apos;s to build defensible advantages that compound over time. Investors want to see that you&apos;ve thought about what you own and how you protect it.</p>
              <p className={styles.guideTextAr}>استراتيجية الملكية الفكرية تحمي ما يجعل شركتك قيّمة. لمعظم شركات البرمجيات، العلامات التجارية والأسرار التجارية أهم من براءات الاختراع.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO FILL THIS</h4>
              <ol className={styles.guideList}>
                <li>Inventory everything you own with IP value — software, content, data, brand, methods</li>
                <li>Trademark your name and logo first — cheapest and most important protection</li>
                <li>Evaluate patents honestly — for most SaaS startups, speed beats patents</li>
                <li>Document trade secrets and restrict access — they lose protection if shared publicly</li>
                <li>Decide what to open-source strategically — giving away value can drive growth</li>
                <li>Budget $2–5K for initial IP protection, scale with revenue</li>
              </ol>
            </div>
            <div className={styles.exampleBlock}>
              <h4 className={styles.exampleTitle}>EXAMPLE (Trademarks)</h4>
              <p>Registered: &apos;Nüwa&apos; (English), &apos;نوا&apos; (Arabic) with SAIP. Pending: UAE. Planned: GCC-wide. (~400 chars)</p>
              <h4 className={styles.exampleTitle}>EXAMPLE (Timeline)</h4>
              <p>Q2: Trademark Saudi + UAE ($1,500). Q3: Copyright content ($500). Q4: Trade secret vault. Year 1: ~$2,700.</p>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>For most software startups, data and network effects are stronger moats than patents. Defensibility hierarchy: 1) Network effects, 2) Data advantages, 3) Brand, 4) Switching costs, 5) Patents (last resort, expensive, slow). Focus your IP strategy on building #1–4 before spending on #5.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
