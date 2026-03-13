/**
 * عرض نتائج الـ AI كبطاقات منظمة — بدون فورم، فقط محتوى للقراءة والنسخ.
 * Optional onClear shows a Delete button when there is content (to clear saved data).
 */
import styles from './AiResultCards.module.css'

export interface ResultSection {
  id: string
  title: string
  titleAr: string
}

interface AiResultCardsProps {
  sections: ResultSection[]
  values: Record<string, string>
  onClear?: () => void
}

function copyText(text: string) {
  if (!text) return
  navigator.clipboard.writeText(text).catch(() => {})
}

export function AiResultCards({ sections, values, onClear }: AiResultCardsProps) {
  const hasContent = Object.values(values).some((v) => (v ?? '').trim().length > 0)
  const showDelete = onClear && hasContent

  return (
    <div className={styles.wrap}>
      {sections.map((s) => {
        const content = values[s.id]?.trim() || ''
        return (
          <div key={s.id} className={styles.card}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>{s.title}</h3>
              <p className={styles.cardTitleAr}>{s.titleAr}</p>
              <button
                type="button"
                className={styles.copyBtn}
                onClick={() => copyText(content)}
                disabled={!content}
                aria-label="Copy"
              >
                <span aria-hidden>⎘</span> Copy
              </button>
            </div>
            <div className={styles.cardBody}>
              {content ? (
                <p className={styles.content}>{content}</p>
              ) : (
                <p className={styles.placeholder}>—</p>
              )}
            </div>
          </div>
        )
      })}
      {showDelete && (
        <div className={styles.clearFooter}>
          <button type="button" className={styles.clearBtn} onClick={onClear} aria-label="Delete saved data">
            Delete
          </button>
          <span className={styles.clearHint}>Clear saved data to create new content</span>
        </div>
      )}
    </div>
  )
}
