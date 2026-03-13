/**
 * مدخل واحد خاص بالأداة فقط + زر التوليد.
 * التسمية والـ placeholder من foundationToolPrompts حسب toolId.
 */
import { FOUNDATION_TOOL_PROMPTS } from '../data/foundationToolPrompts'
import toolLayoutStyles from './AiToolLayout.module.css'
import styles from './ToolInputBlock.module.css'

interface ToolInputBlockProps {
  toolId: string
  value: string
  onChange: (v: string) => void
  onGenerate: (toolInput: string) => void
  loading: boolean
  generateLabel?: string
}

export function ToolInputBlock ({
  toolId,
  value,
  onChange,
  onGenerate,
  loading,
  generateLabel = 'Generate with AI',
}: ToolInputBlockProps) {
  const config = FOUNDATION_TOOL_PROMPTS[toolId]
  if (!config) return null

  return (
    <div className={toolLayoutStyles.emptyState}>
      <label className={styles.label}>
        <span className={styles.labelEn}>{config.label}</span>
        <span className={styles.labelAr}>{config.labelAr}</span>
      </label>
      <textarea
        className={styles.input}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={config.placeholder}
        rows={2}
        aria-label={config.label}
      />
      <button
        type="button"
        className={toolLayoutStyles.generateBtnPrimary}
        onClick={() => onGenerate(value)}
        disabled={loading}
        aria-busy={loading}
      >
        <span className={styles.generateIcon} aria-hidden>✦</span>
        {loading ? 'Generating…' : generateLabel}
      </button>
      <p className={styles.hint}>
        Context from your Dashboard (startup name & one-liner) is used automatically. Add a hint above for this tool only.
      </p>
    </div>
  )
}
