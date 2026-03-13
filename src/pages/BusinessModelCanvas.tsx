import { useState } from 'react'
import { Link } from 'react-router-dom'
import { SidebarSearch } from '../components/SidebarSearch'
import { SidebarProjectHeader } from '../components/SidebarProjectHeader'
import { SidebarUserBlock } from '../components/SidebarUserBlock'
import { AiErrorBar } from '../components/AiErrorBar'
import { ToolInputBlock } from '../components/ToolInputBlock'
import toolLayoutStyles from '../components/AiToolLayout.module.css'
import { useFoundationAI } from '../hooks/useFoundationAI'
import layoutStyles from './CommandCenter.module.css'
import styles from './BusinessModelCanvas.module.css'

const SIDEBAR_SECTIONS = [
  { id: '01', title: 'Foundation', titleAr: 'الأساسيات' },
  { id: '02', title: 'Plan', titleAr: 'الخطة' },
  { id: '03', title: 'Launch', titleAr: 'الإطلاق' },
  { id: '04', title: 'Grow', titleAr: 'النمو' },
  { id: '05', title: 'Financials', titleAr: 'الأرقام' },
]

const RECOMMENDED_MODEL_BLOCK = {
  id: 'recommended_model',
  title: 'Recommended Business Model',
  titleAr: 'نموذج العمل المقترح',
}

const CANVAS_BLOCKS = [
  { id: 'partners', title: 'Key Partners', titleAr: 'الشركاء الرئيسيون' },
  { id: 'activities', title: 'Key Activities', titleAr: 'الأنشطة الرئيسية' },
  { id: 'value', title: 'Value Proposition', titleAr: 'القيمة المقترحة' },
  { id: 'relationships', title: 'Customer Relationships', titleAr: 'علاقات العملاء' },
  { id: 'segments', title: 'Customer Segments', titleAr: 'شرائح العملاء' },
  { id: 'resources', title: 'Key Resources', titleAr: 'الموارد الرئيسية' },
  { id: 'channels', title: 'Channels', titleAr: 'القنوات' },
  { id: 'cost', title: 'Cost Structure', titleAr: 'هيكل التكاليف' },
  { id: 'revenue', title: 'Revenue Streams', titleAr: 'مصادر الإيرادات' },
]

const INITIAL_VALUES: Record<string, string> = {}

export function BusinessModelCanvas() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [toolInput, setToolInput] = useState('')
  const { values, handleGenerate, clearSaved, aiLoading, aiError } = useFoundationAI('business-model-canvas', INITIAL_VALUES)
  const hasContent =
    (values[RECOMMENDED_MODEL_BLOCK.id] ?? '').trim().length > 0 ||
    CANVAS_BLOCKS.some((b) => (values[b.id] ?? '').trim().length > 0)

  return (
    <div className={layoutStyles.layout}>
      <button
        type="button"
        className={layoutStyles.menuToggle}
        onClick={() => setSidebarOpen((o) => !o)}
        aria-label={sidebarOpen ? 'Close menu' : 'Open menu'}
        aria-expanded={sidebarOpen}
      >
        <span className={layoutStyles.menuToggleBar} />
        <span className={layoutStyles.menuToggleBar} />
        <span className={layoutStyles.menuToggleBar} />
      </button>
      <div
        className={layoutStyles.sidebarBackdrop}
        data-open={sidebarOpen}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />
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
              <Link
                key={s.id}
                to={s.id === '01' ? '/demo/foundation' : '/demo'}
                className={s.id === '01' ? layoutStyles.navItemActive : layoutStyles.navItem}
                onClick={() => setSidebarOpen(false)}
              >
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
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link to="/demo">Dashboard</Link>
          <span className={styles.breadcrumbSep}>/</span>
          <span>Foundation</span>
          <span className={styles.breadcrumbSep}>/</span>
          <span>Business Model Canvas</span>
        </nav>
        <header className={styles.pageHeader}>
          <div>
            <h1 className={styles.pageTitle}>Business Model Canvas</h1>
            <p className={styles.pageTitleAr}>نموذج العمل التجاري</p>
            <p className={styles.pageDesc}>Answer the question below. AI builds your full canvas. Dashboard context is used automatically.</p>
          </div>
          {hasContent && (
            <button type="button" className={styles.doneBtn}>
              <span className={styles.doneCheck} aria-hidden>✓</span>
              Done
            </button>
          )}
        </header>

        {aiError && <AiErrorBar message={aiError} />}

        {!hasContent ? (
          <ToolInputBlock
            toolId="business-model-canvas"
            value={toolInput}
            onChange={setToolInput}
            onGenerate={handleGenerate}
            loading={aiLoading}
          />
        ) : (
          <>
            {(values[RECOMMENDED_MODEL_BLOCK.id] ?? '').trim() && (
              <section className={styles.recommendedModelBanner} data-block="recommended_model">
                <h3 className={styles.recommendedModelTitle}>{RECOMMENDED_MODEL_BLOCK.title}</h3>
                <p className={styles.recommendedModelTitleAr}>{RECOMMENDED_MODEL_BLOCK.titleAr}</p>
                <p className={styles.recommendedModelContent}>
                  {values[RECOMMENDED_MODEL_BLOCK.id].trim()}
                </p>
              </section>
            )}
            <div className={styles.canvasGrid}>
              {CANVAS_BLOCKS.map((block) => {
                const content = (values[block.id] ?? '').trim()
                const lines = content ? content.split(/\n/).filter(Boolean) : []
                return (
                  <section key={block.id} className={styles.canvasBlock} data-block={block.id}>
                    <h3 className={styles.blockTitle}>{block.title}</h3>
                    <p className={styles.blockTitleAr}>{block.titleAr}</p>
                    {content ? (
                      lines.length > 1 ? (
                        <ul className={styles.blockList}>
                          {lines.map((line, i) => (
                            <li key={i}>{line.replace(/^[-•*]\s*/, '')}</li>
                          ))}
                        </ul>
                      ) : (
                        <p className={styles.blockContent}>{content}</p>
                      )
                    ) : (
                      <p className={styles.blockPlaceholder}>—</p>
                    )}
                  </section>
                )
              })}
            </div>
            <div className={toolLayoutStyles.regenerateWrap}>
              <ToolInputBlock
                toolId="business-model-canvas"
                value={toolInput}
                onChange={setToolInput}
                onGenerate={handleGenerate}
                loading={aiLoading}
                generateLabel="Regenerate with AI"
              />
              <div className={styles.clearFooter}>
                <button type="button" className={styles.clearBtn} onClick={clearSaved} aria-label="Delete saved data">
                  Delete
                </button>
                <span className={styles.clearHint}>Clear saved data to create new content</span>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
