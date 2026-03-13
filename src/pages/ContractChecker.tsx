import { useState, useCallback, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { analyzeContract } from '../services/ai'
import { extractTextFromFile } from '../utils/contractFileExtract'
import layoutStyles from './CommandCenter.module.css'
import styles from './ContractChecker.module.css'

const STORAGE_KEY = 'aurora-tool-data-contract-checker'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const FIELDS: { id: string; labelEn: string; labelAr: string; icon: string }[] = [
  { id: 'dangerousTerms', labelEn: 'Dangerous terms', labelAr: 'شروط خطيرة', icon: '⚠️' },
  { id: 'isFair', labelEn: 'Is the contract fair?', labelAr: 'هل العقد عادل؟', icon: '⚖️' },
  { id: 'summary', labelEn: 'Summary', labelAr: 'ملخص', icon: '📋' },
  { id: 'recommendations', labelEn: 'Recommendations', labelAr: 'التوصيات', icon: '✅' },
]

type FormState = Record<string, string>

function loadStored(): FormState {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) {
      const parsed = JSON.parse(s) as Record<string, string>
      const out: FormState = {}
      FIELDS.forEach((f) => { out[f.id] = typeof parsed[f.id] === 'string' ? parsed[f.id] : '' })
      return out
    }
  } catch (_) {}
  return Object.fromEntries(FIELDS.map((f) => [f.id, '']))
}

export function ContractChecker() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [pasteText, setPasteText] = useState('')
  const [fileName, setFileName] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(loadStored)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)
  const [cardsRevealed, setCardsRevealed] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(form))
    } catch (_) {}
  }, [form])

  const runAnalysis = useCallback(async (contractText: string) => {
    if (contractText.length < 50) {
      setAiError('Contract text is too short (need at least 50 characters). Paste more or upload a PDF/DOCX.')
      return
    }
    setAiError(null)
    setAiLoading(true)
    setCardsRevealed(false)
    try {
      const sections = await analyzeContract(contractText)
      const next: FormState = { ...form }
      sections.forEach((s) => {
        if (s.id && next.hasOwnProperty(s.id)) next[s.id] = (s.content || '').trim()
      })
      setForm(next)
      requestAnimationFrame(() => setCardsRevealed(true))
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'Contract analysis failed')
    } finally {
      setAiLoading(false)
    }
  }, [form])

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setFileName(file.name)
    setAiError(null)
    try {
      const text = await extractTextFromFile(file)
      setPasteText(text)
      await runAnalysis(text)
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Could not read file. Use PDF or DOCX.')
    }
    e.target.value = ''
  }, [runAnalysis])

  const handleAnalyzePaste = useCallback(() => {
    runAnalysis(pasteText.trim())
  }, [pasteText, runAnalysis])

  const handleDelete = useCallback(() => {
    if (!window.confirm('Clear all Contract Checker results? This cannot be undone.')) return
    setForm(Object.fromEntries(FIELDS.map((f) => [f.id, ''])))
    setPasteText('')
    setFileName(null)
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
            <span>Contract Checker</span>
          </nav>
          <Link to="/demo/plan" className={styles.backLink} aria-label="Back to Plan">←</Link>
        </div>
        <header className={styles.pageHeader}>
          <div className={styles.titleBlock}>
            <span className={styles.titleIcon} aria-hidden>📄</span>
            <div>
              <h1 className={styles.pageTitle}>Contract Checker</h1>
              <p className={styles.pageTitleAr}>مراجعة العقود</p>
              <p className={styles.pageDesc}>Upload a contract (PDF or DOCX) or paste text — AI tells you dangerous terms, whether it&apos;s fair, and what to do next. Auto-saved.</p>
            </div>
          </div>
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        <div className={styles.contentGrid}>
          <div className={styles.mainContent}>
            <div className={styles.uploadSection}>
              <label className={styles.oneInputLabel}>Upload contract (PDF or DOCX)</label>
              <p className={styles.oneInputHint}>ارفع العقد بصيغة PDF أو DOCX — أو الصق النص أدناه. الـ AI يحدد الشروط الخطيرة وهل العقد عادل.</p>
              <div className={styles.uploadRow}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.doc"
                  className={styles.fileInput}
                  onChange={handleFileSelect}
                  aria-label="Choose PDF or DOCX file"
                />
                <button type="button" className={styles.uploadBtn} onClick={() => fileInputRef.current?.click()}>
                  Choose PDF or DOCX
                </button>
                {fileName && <span className={styles.fileName}>{fileName}</span>}
              </div>

              <label className={styles.pasteLabel}>Or paste contract text</label>
              <textarea className={styles.oneInputTextarea} value={pasteText} onChange={(e) => setPasteText(e.target.value)} placeholder="Paste contract text here (e.g. from a copy-paste)..." rows={6} />
              <div className={styles.oneInputActions}>
                <button type="button" className={styles.generateAllBtn} onClick={handleAnalyzePaste} disabled={aiLoading || pasteText.trim().length < 50}>
                  {aiLoading ? 'Analyzing…' : 'Analyze contract with AI ✦'}
                </button>
                {hasContent && <span className={styles.savedBadge}>Saved</span>}
                <button type="button" className={styles.deleteBtn} onClick={handleDelete} title="Clear all">Delete</button>
              </div>
            </div>

            <div className={styles.outputSection}>
              <h2 className={styles.outputSectionTitle}>AI analysis</h2>
              <p className={styles.outputSectionTitleAr}>هل فيه شروط خطيرة؟ هل العقد عادل؟</p>
              {!hasContent ? (
                <p className={styles.outputEmpty}>Upload a PDF/DOCX or paste contract text and click Analyze. The AI will list dangerous terms, say if the contract is fair, and recommend next steps.</p>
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
                      <div className={styles.fieldContent}>{form[f.id] || '—'}</div>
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
              <p className={styles.guideText}>Contract Checker helps you spot dangerous or unfair terms before you sign. Upload your contract (PDF or DOCX) or paste the text. The AI tells you: Are there dangerous terms? Is the contract fair? What should you do next?</p>
              <p className={styles.guideTextAr}>مراجعة العقود: شروط خطيرة؟ هل العقد عادل؟ توصيات.</p>
            </div>
            <div className={styles.guideBlock}>
              <h4 className={styles.guideBlockTitle}>HOW TO USE</h4>
              <ol className={styles.guideList}>
                <li>Upload a PDF or DOCX file, or paste contract text.</li>
                <li>Click Analyze. The AI reads the content and returns a short report.</li>
                <li>Review dangerous terms, fairness, and recommendations.</li>
                <li>For important contracts, always consider a lawyer — this tool is guidance only.</li>
              </ol>
            </div>
            <div className={styles.proTip}>
              <h4 className={styles.proTipTitle}>✦ PRO TIP</h4>
              <p>This tool is not a substitute for legal advice. Use it to spot red flags and prepare questions for a lawyer. Unlimited liability, broad IP assignment, or one-sided termination clauses are common issues to watch.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
