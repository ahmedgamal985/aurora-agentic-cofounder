/**
 * BYOK (Bring Your Own Key) — store and read API keys per provider.
 * Keys are stored in localStorage; active provider is used for AI requests.
 */

export type ByokProvider = 'openai' | 'gemini' | 'claude' | 'deepinfra' | 'openrouter'

export const BYOK_PROVIDERS: { id: ByokProvider; label: string }[] = [
  { id: 'openai', label: 'OpenAI' },
  { id: 'gemini', label: 'Gemini' },
  { id: 'claude', label: 'Claude' },
  { id: 'deepinfra', label: 'Deep Infra' },
  { id: 'openrouter', label: 'Open Router' },
]

const STORAGE_KEYS = 'aurora-byok-keys'
const STORAGE_ACTIVE = 'aurora-byok-active'

export interface ByokKeys {
  openai: string
  gemini: string
  claude: string
  deepinfra: string
  openrouter: string
}

const emptyKeys: ByokKeys = {
  openai: '',
  gemini: '',
  claude: '',
  deepinfra: '',
  openrouter: '',
}

export function getByokKeys(): ByokKeys {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS)
    if (!raw) return { ...emptyKeys }
    const parsed = JSON.parse(raw) as Partial<ByokKeys>
    return { ...emptyKeys, ...parsed }
  } catch {
    return { ...emptyKeys }
  }
}

export function setByokKey(provider: ByokProvider, value: string): void {
  const keys = getByokKeys()
  keys[provider] = (value || '').trim()
  try {
    localStorage.setItem(STORAGE_KEYS, JSON.stringify(keys))
  } catch (_) {}
}

export function getByokActive(): ByokProvider {
  try {
    const raw = localStorage.getItem(STORAGE_ACTIVE)
    if (raw && BYOK_PROVIDERS.some((p) => p.id === raw)) return raw as ByokProvider
  } catch (_) {}
  return 'deepinfra'
}

export function setByokActive(provider: ByokProvider): void {
  try {
    localStorage.setItem(STORAGE_ACTIVE, provider)
  } catch (_) {}
}

/** Returns the key for the active provider, or null if none set. */
export function getActiveByokKey(): { provider: ByokProvider; key: string } | null {
  const active = getByokActive()
  const keys = getByokKeys()
  const key = (keys[active] || '').trim()
  if (!key) return null
  return { provider: active, key }
}
