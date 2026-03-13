import { useState, useCallback, useEffect } from 'react'
import {
  BYOK_PROVIDERS,
  getByokKeys,
  setByokKey,
  getByokActive,
  setByokActive,
  type ByokProvider,
} from '../utils/byokStorage'
import styles from './SidebarSettings.module.css'

export function SidebarSettings() {
  const [open, setOpen] = useState(false)
  const [keys, setKeys] = useState(getByokKeys())
  const [active, setActive] = useState<ByokProvider>(getByokActive())

  useEffect(() => {
    setKeys(getByokKeys())
    setActive(getByokActive())
  }, [open])

  const handleSaveKey = useCallback((provider: ByokProvider, value: string) => {
    setByokKey(provider, value)
    setKeys((prev) => ({ ...prev, [provider]: value.trim() }))
  }, [])

  const handleActiveChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const v = e.target.value as ByokProvider
    setByokActive(v)
    setActive(v)
  }, [])

  return (
    <div className={styles.wrap}>
      <button
        type="button"
        className={styles.triggerBtn}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="byok-panel"
        id="byok-trigger"
        aria-label={open ? 'Close BYOK settings' : 'Open BYOK settings'}
      >
        <span className={styles.triggerIcon} aria-hidden>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
          </svg>
        </span>
        <span>BYOK</span>
      </button>

      {open && (
        <div
          id="byok-panel"
          className={styles.panel}
          role="region"
          aria-labelledby="byok-trigger"
        >
          <div className={styles.panelHeader}>
            <p className={styles.panelTitle}>Bring Your Own Key</p>
            <p className={styles.panelSubtitle}>Add your API key per provider. AI uses the active provider.</p>
            <p className={styles.safetyLine}>Your keys are stored only in your browser — never sent to our servers. User safety first.</p>
          </div>

          <div className={styles.activeRow}>
            <label className={styles.activeLabel} htmlFor="byok-active">Active provider</label>
            <select
              id="byok-active"
              className={styles.activeSelect}
              value={active}
              onChange={handleActiveChange}
              aria-label="Active AI provider"
            >
              {BYOK_PROVIDERS.map((p) => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
          </div>

          <ul className={styles.providerList}>
            {BYOK_PROVIDERS.map((p) => (
              <li key={p.id} className={styles.providerItem}>
                <div className={styles.providerRow}>
                  <span className={styles.providerLabel}>{p.label}</span>
                  {keys[p.id] ? <span className={styles.savedBadge}>Saved</span> : null}
                </div>
                <input
                  type="password"
                  className={styles.providerInput}
                  placeholder={`${p.label} API key`}
                  value={keys[p.id] || ''}
                  onChange={(e) => setKeys((prev) => ({ ...prev, [p.id]: e.target.value }))}
                  onBlur={(e) => handleSaveKey(p.id, e.target.value)}
                  aria-label={`${p.label} API key`}
                  autoComplete="off"
                />
              </li>
            ))}
          </ul>

          <p className={styles.hint}>
            Keys stay in your browser only — we never store them on our servers. Use the active provider above for AI. OpenAI, Deep Infra & Open Router supported; Gemini/Claude via Open Router.
          </p>
        </div>
      )}
    </div>
  )
}
