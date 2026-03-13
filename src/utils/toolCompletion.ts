/**
 * Reads completion status from localStorage so dashboard lists show "Done ✓"
 * only when the user has actually completed the tool (content or marked done).
 */

const FOUNDATION_PREFIX = 'aurora-tool-data-'
const FINANCIAL_STORAGE_KEYS: Record<string, string> = {
  'runway-calculator': 'aurora-runway-calculator',
  'budget-tracker': 'aurora-budget-tracker',
  'cash-flow': 'aurora-cash-flow',
  'cap-table': 'aurora-cap-table',
  'valuation-calculator': 'aurora-valuation-calculator',
  'fundraising-tracker': 'aurora-fundraising-tracker',
  'pitch-deck-outline': 'aurora-pitch-deck-outline',
  'investor-update': 'aurora-investor-update',
  'investor-pipeline': 'aurora-investor-pipeline',
  'financial-model': 'aurora-financial-model',
  'unit-economics': 'aurora-unit-economics',
}

function hasAnyContent(obj: unknown): boolean {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false
  return Object.values(obj).some(
    (v) => typeof v === 'string' && (v as string).trim().length > 0
  )
}

/**
 * Returns true only when the tool is completed (saved content or user marked done).
 * Use the tool's storage id (e.g. from href: launch-plan, runway-calculator).
 */
export function getToolCompletionStatus(toolId: string): boolean {
  if (!toolId) return false
  try {
    const financialKey = FINANCIAL_STORAGE_KEYS[toolId]
    if (financialKey) {
      if (toolId === 'investor-pipeline') {
        const marked = localStorage.getItem('aurora-investor-pipeline-marked') === 'true'
        if (marked) return true
        const raw = localStorage.getItem(financialKey)
        if (!raw) return false
        const arr = JSON.parse(raw)
        return Array.isArray(arr) && arr.length > 0
      }
      if (toolId === 'pitch-deck-outline' || toolId === 'investor-update') {
        const raw = localStorage.getItem(financialKey)
        if (!raw) return false
        const data = JSON.parse(raw)
        return hasAnyContent(data)
      }
      const raw = localStorage.getItem(financialKey)
      if (!raw) return false
      const data = JSON.parse(raw) as { completed?: boolean }
      return data?.completed === true
    }
    const key = FOUNDATION_PREFIX + toolId
    const raw = localStorage.getItem(key)
    if (!raw) return false
    const data = JSON.parse(raw)
    return hasAnyContent(data)
  } catch {
    return false
  }
}
