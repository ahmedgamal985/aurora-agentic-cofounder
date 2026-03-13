/**
 * Aurora Agentic Co-Founder AI — BYOK supported: use active provider key from settings.
 */

import { getActiveByokKey } from '../utils/byokStorage'

export interface StartupContext {
  name?: string
  oneLiner?: string
  sector?: string
  mentorType?: string
}

export interface GeneratedSection {
  id: string
  content: string
}

const API_BASE = '/api'

export async function generateFoundationTool (
  toolId: string,
  startupContext: StartupContext = {},
  toolInput?: string
): Promise<GeneratedSection[]> {
  const byok = getActiveByokKey()
  const body: Record<string, unknown> = {
    toolId,
    startupContext,
    toolInput: toolInput?.trim() || undefined,
  }
  if (byok) {
    body.byokProvider = byok.provider
    body.byokApiKey = byok.key
  }

  const res = await fetch(`${API_BASE}/ai/generate-foundation`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error((err as { error?: string }).error || 'AI generation failed')
  }
  const data = await res.json()
  return (data.sections ?? []) as GeneratedSection[]
}

export interface ContractSection {
  id: string
  content: string
}

export async function analyzeContract (contractText: string): Promise<ContractSection[]> {
  const byok = getActiveByokKey()
  const body: Record<string, unknown> = { contractText: contractText.trim() }
  if (byok) {
    body.byokProvider = byok.provider
    body.byokApiKey = byok.key
  }
  const res = await fetch(`${API_BASE}/ai/analyze-contract`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error((err as { error?: string }).error || 'Contract analysis failed')
  }
  const data = await res.json()
  return (data.sections ?? []) as ContractSection[]
}
