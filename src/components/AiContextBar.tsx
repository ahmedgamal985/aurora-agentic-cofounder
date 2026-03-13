import { useStartupContext } from '../context/StartupContext'
import styles from './AiContextBar.module.css'

export function AiContextBar() {
  const startup = useStartupContext()
  return (
    <div className={styles.bar}>
      <label className={styles.label}>
        <span>Startup name</span>
        <input
          type="text"
          placeholder="e.g. Aurora Agentic Co-Founder"
          value={startup.name}
          onChange={(e) => startup.setName(e.target.value)}
          className={styles.input}
        />
      </label>
      <label className={styles.label}>
        <span>One line (what you do)</span>
        <input
          type="text"
          placeholder="e.g. Agentic AI Co-Founder from idea to pitch"
          value={startup.oneLiner}
          onChange={(e) => startup.setOneLiner(e.target.value)}
          className={styles.input}
        />
      </label>
    </div>
  )
}
