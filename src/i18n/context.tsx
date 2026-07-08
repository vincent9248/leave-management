import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import { en, zh } from './translations'

export type Lang = 'en' | 'zh'

type TranslationDict = typeof en

interface LangContextType {
  lang: Lang
  setLang: (l: Lang) => void
  t: (path: string, vars?: Record<string, string | number>) => string
  getWeekdays: () => string[]
  dict: TranslationDict
}

const LangContext = createContext<LangContextType | null>(null)

function resolvePath(obj: unknown, path: string): unknown {
  const keys = path.split('.')
  let current: unknown = obj
  for (const key of keys) {
    if (current && typeof current === 'object' && key in current) {
      current = (current as Record<string, unknown>)[key]
    } else {
      return undefined
    }
  }
  return current
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('lang')
      if (saved === 'en' || saved === 'zh') return saved
    }
    return 'en'
  })

  const dict = lang === 'zh' ? zh : en

  const setLang = useCallback((l: Lang) => {
    setLangState(l)
    if (typeof window !== 'undefined') {
      localStorage.setItem('lang', l)
    }
  }, [])

  const t = useCallback(
    (path: string, vars?: Record<string, string | number>): string => {
      const value = resolvePath(dict, path)
      if (typeof value !== 'string') return path
      if (vars) {
        return value.replace(/\{(\w+)\}/g, (_, key: string) =>
          String(vars[key] ?? `{${key}}`)
        )
      }
      return value
    },
    [dict]
  )

  const getWeekdays = useCallback(() => {
    return dict.calendar.weekdays
  }, [dict])

  return (
    <LangContext.Provider value={{ lang, setLang, t, getWeekdays, dict }}>
      {children}
    </LangContext.Provider>
  )
}

export function useLang(): LangContextType {
  const ctx = useContext(LangContext)
  if (!ctx) {
    throw new Error('useLang must be used within a LanguageProvider')
  }
  return ctx
}
