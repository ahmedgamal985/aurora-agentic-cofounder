/**
 * سياق المشروع الناشئ — يُستخدم في كل أدوات Foundation لتوليد مخرجات AI.
 * المستخدم يدخل الاسم وسطر واحد مرة، والـ AI يملأ كل الأداة.
 */
import { createContext, useContext, useState, useCallback } from 'react'

export interface StartupContextValue {
  name: string
  oneLiner: string
  sector: string
  userName: string
  setName: (v: string) => void
  setOneLiner: (v: string) => void
  setSector: (v: string) => void
  setUserName: (v: string) => void
  toPayload: () => { name?: string; oneLiner?: string; sector?: string }
}

const defaultValue: StartupContextValue = {
  name: '',
  oneLiner: '',
  sector: '',
  userName: 'Ahmed Gamal',
  setName: () => {},
  setOneLiner: () => {},
  setSector: () => {},
  setUserName: () => {},
  toPayload: () => ({}),
}

const StartupContext = createContext<StartupContextValue>(defaultValue)

const STORAGE_KEY = 'aurora-agentic-cofounder-startup-context'

function loadStored () {
  try {
    const s = localStorage.getItem(STORAGE_KEY)
    if (s) {
      const j = JSON.parse(s)
      return {
        name: j.name ?? '',
        oneLiner: j.oneLiner ?? '',
        sector: j.sector ?? '',
        userName: typeof j.userName === 'string' ? j.userName : 'Ahmed Gamal',
      }
    }
  } catch (_) {}
  return { name: '', oneLiner: '', sector: '', userName: 'Ahmed Gamal' }
}

function saveStored (name: string, oneLiner: string, sector: string, userName: string) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ name, oneLiner, sector, userName }))
  } catch (_) {}
}

export function StartupProvider ({ children }: { children: React.ReactNode }) {
  const [stored] = useState(loadStored)
  const [name, setNameState] = useState(stored.name)
  const [oneLiner, setOneLinerState] = useState(stored.oneLiner)
  const [sector, setSectorState] = useState(stored.sector)
  const [userName, setUserNameState] = useState(stored.userName ?? 'Ahmed Gamal')

  const setName = useCallback((v: string) => {
    setNameState(v)
    saveStored(v, oneLiner, sector, userName)
  }, [oneLiner, sector, userName])

  const setOneLiner = useCallback((v: string) => {
    setOneLinerState(v)
    saveStored(name, v, sector, userName)
  }, [name, sector, userName])

  const setSector = useCallback((v: string) => {
    setSectorState(v)
    saveStored(name, oneLiner, v, userName)
  }, [name, oneLiner, userName])

  const setUserName = useCallback((v: string) => {
    setUserNameState(v)
    saveStored(name, oneLiner, sector, v)
  }, [name, oneLiner, sector])

  const toPayload = useCallback(() => ({
    name: name.trim() || undefined,
    oneLiner: oneLiner.trim() || undefined,
    sector: sector.trim() || undefined,
  }), [name, oneLiner, sector])

  const value: StartupContextValue = {
    name,
    oneLiner,
    sector,
    userName,
    setName,
    setOneLiner,
    setSector,
    setUserName,
    toPayload,
  }

  return (
    <StartupContext.Provider value={value}>
      {children}
    </StartupContext.Provider>
  )
}

export function useStartupContext () {
  return useContext(StartupContext)
}
