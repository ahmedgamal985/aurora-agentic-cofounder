/**
 * Hook for Foundation tools: AI-generated content via DeepInfra.
 * Persists results to localStorage per tool; clearSaved wipes and resets.
 */
import { useState, useCallback, useEffect } from 'react'
import { useStartupContext } from '../context/StartupContext'
import { generateFoundationTool } from '../services/ai'

const STORAGE_PREFIX = 'aurora-tool-data-'

function loadStoredValues (toolId: string, initialValues: Record<string, string>): Record<string, string> {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + toolId)
    if (!raw) return { ...initialValues }
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return { ...initialValues, ...parsed }
    }
  } catch {
    /* ignore */
  }
  return { ...initialValues }
}

function saveStoredValues (toolId: string, values: Record<string, string>) {
  const hasContent = Object.values(values).some((v) => (v ?? '').trim().length > 0)
  if (!hasContent) return
  try {
    localStorage.setItem(STORAGE_PREFIX + toolId, JSON.stringify(values))
  } catch {
    /* ignore */
  }
}

export function useFoundationAI (
  toolId: string,
  initialValues: Record<string, string>
) {
  const [values, setValues] = useState<Record<string, string>>(() => loadStoredValues(toolId, initialValues))
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)
  const startup = useStartupContext()

  useEffect(() => {
    saveStoredValues(toolId, values)
  }, [toolId, values])

  const setSection = useCallback((id: string, content: string) => {
    setValues((prev) => ({ ...prev, [id]: content }))
    setAiError(null)
  }, [])

  const clearSaved = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_PREFIX + toolId)
    } catch {
      /* ignore */
    }
    setValues({ ...initialValues })
    setAiError(null)
  }, [toolId, initialValues])

  const handleGenerate = useCallback(async (toolInput?: string) => {
    setAiError(null)
    setAiLoading(true)
    try {
      const sections = await generateFoundationTool(toolId, startup.toPayload(), toolInput)
      setValues((prev) => {
        const next = { ...prev }
        for (const s of sections) {
          next[s.id] = s.content
        }
        return next
      })
    } catch (e) {
      setAiError(e instanceof Error ? e.message : 'AI generation failed')
    } finally {
      setAiLoading(false)
    }
  }, [toolId, startup])

  return { values, setSection, handleGenerate, clearSaved, aiLoading, aiError, startup }
}
