/**
 * Read onboarding data (from Start Free flow) for display on dashboard.
 */

const ONBOARDING_STORAGE_KEY = 'aurora-onboarding'

export interface OnboardingData {
  startupName?: string
  tagline?: string
  industry?: string
  country?: string
  stage?: string
  currency?: string
  challenges?: string[]
}

const STAGE_LABELS: Record<string, { en: string; ar: string }> = {
  idea: { en: 'Idea Stage', ar: 'مرحلة الفكرة' },
  building: { en: 'Building', ar: 'مرحلة البناء' },
  launched: { en: 'Launched', ar: 'تم الإطلاق' },
  growing: { en: 'Growing', ar: 'مرحلة النمو' },
  scaling: { en: 'Scaling', ar: 'مرحلة التوسع' },
}

export function loadOnboardingFromStorage(): Partial<OnboardingData> {
  try {
    const s = localStorage.getItem(ONBOARDING_STORAGE_KEY)
    if (s) return JSON.parse(s)
  } catch (_) {}
  return {}
}

export function getStageLabel(stageId: string): string {
  return (STAGE_LABELS[stageId]?.en ?? stageId) || ''
}

export function getStageLabelAr(stageId: string): string {
  return (STAGE_LABELS[stageId]?.ar ?? stageId) || ''
}
