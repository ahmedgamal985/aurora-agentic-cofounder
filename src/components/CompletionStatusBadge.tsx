import styles from './CompletionStatusBadge.module.css'

interface CompletionStatusBadgeProps {
  /** true when user marked done OR all required data is complete */
  isComplete: boolean
  onMarkDone: () => void
}

export function CompletionStatusBadge({ isComplete, onMarkDone }: CompletionStatusBadgeProps) {
  if (isComplete) {
    return (
      <div className={styles.badge} data-status="completed">
        <span className={styles.statusDone}>Done ✓</span>
        <span className={styles.statusCompleted}>Completed</span>
      </div>
    )
  }
  return (
    <div className={styles.badge} data-status="in-progress">
      <span className={styles.statusInProgress}>In progress</span>
      <span className={styles.statusInProgressAr}>قيد الإكمال</span>
      <button type="button" className={styles.markDoneBtn} onClick={onMarkDone}>
        Mark done
      </button>
    </div>
  )
}
