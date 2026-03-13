import { useStartupContext } from '../context/StartupContext'
import { SidebarSettings } from './SidebarSettings'
import styles from './SidebarUserBlock.module.css'

interface SidebarUserBlockProps {
  layoutStyles: Record<string, string>
}

/** First letter of first and last name (e.g. "Ahmed Gamal" → "AG", "Ahmed" → "A") */
function getInitials(fullName: string): string {
  const parts = (fullName || '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'U'
  if (parts.length === 1) return parts[0][0].toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function SidebarUserBlock({ layoutStyles }: SidebarUserBlockProps) {
  const { userName, setUserName } = useStartupContext()
  const initials = getInitials(userName)

  return (
    <div className={styles.footerWrap}>
      <SidebarSettings />
      <div className={layoutStyles.userBlock}>
      <span className={layoutStyles.userBadge} aria-hidden>
        {initials}
      </span>
      <div className={layoutStyles.userInfo}>
        <input
          type="text"
          className={`${layoutStyles.userName} ${styles.nameInput}`}
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          placeholder="Your name"
          aria-label="Your name"
        />
        <div className={layoutStyles.userPlan}>SOLO ANNUAL</div>
      </div>
      <span className={layoutStyles.userArrow} aria-hidden>→</span>
      </div>
    </div>
  )
}
