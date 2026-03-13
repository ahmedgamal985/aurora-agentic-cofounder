import { useStartupContext } from '../context/StartupContext'
import styles from './SidebarProjectHeader.module.css'

interface SidebarProjectHeaderProps {
  /** CSS module from CommandCenter.module.css (or same shape) */
  layoutStyles: Record<string, string>
  /** Stage in Arabic from onboarding (e.g. مرحلة البناء) */
  stageAr?: string
}

/** First letter of project name for the icon; fallback 'P' for Project when empty */
function getProjectInitial(name: string): string {
  const t = (name || '').trim()
  if (t.length === 0) return 'P'
  const first = t[0]
  return first.toUpperCase()
}

export function SidebarProjectHeader({ layoutStyles, stageAr }: SidebarProjectHeaderProps) {
  const { name, setName } = useStartupContext()
  const initial = getProjectInitial(name)

  return (
    <div className={layoutStyles.sidebarHeader}>
      <span className={layoutStyles.buildIcon} aria-hidden>
        {initial}
      </span>
      <div className={styles.projectNameBlock}>
        <input
          type="text"
          className={styles.projectNameInput}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Project name"
          aria-label="Project name"
        />
        <div className={layoutStyles.buildTitleAr}>اسم المشروع</div>
        {stageAr && <div className={styles.stageAr}>{stageAr}</div>}
      </div>
    </div>
  )
}
