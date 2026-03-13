import { createContext, useContext, useState, useCallback, useEffect } from 'react'

export type Lang = 'en' | 'ar'

interface LanguageContextValue {
  lang: Lang
  toggleLang: () => void
}

const LanguageContext = createContext<LanguageContextValue | null>(null)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    if (typeof window === 'undefined') return 'en'
    const saved = localStorage.getItem('aurora-agentic-cofounder-lang') as Lang | null
    return saved === 'ar' ? 'ar' : 'en'
  })

  useEffect(() => {
    document.documentElement.lang = lang === 'ar' ? 'ar' : 'en'
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.body.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr')
  }, [lang])

  const toggleLang = useCallback(() => {
    setLang((prev) => {
      const next = prev === 'en' ? 'ar' : 'en'
      localStorage.setItem('aurora-agentic-cofounder-lang', next)
      return next
    })
  }, [])

  return (
    <LanguageContext.Provider value={{ lang, toggleLang }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    return {
      lang: 'en',
      toggleLang: () => {},
    }
  }
  return ctx
}
