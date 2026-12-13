import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import messages from './locales/messages.json'

export const languages = {
  id: { name: 'Bahasa Indonesia', short: 'ID' },
  en: { name: 'English', short: 'EN' },
  'zh-CN': { name: '简体中文', short: '中文' },
  ja: { name: '日本語', short: '日本語' },
  ko: { name: '한국어', short: '한국어' },
  fr: { name: 'Français', short: 'FR' },
  es: { name: 'Español', short: 'ES' },
} as const

export type Locale = keyof typeof languages
export type Theme = 'system' | 'light' | 'dark'
type Values = Record<string, number | string>
type Translate = (message: string, values?: Values) => string

const catalogs: Record<Exclude<Locale, 'id'>, Record<string, string>> = messages
const LOCALE_KEY = 'product-knowledge-language'
const THEME_KEY = 'product-knowledge-theme'

function readPreference(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function savePreference(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // The current page can still use the selected preference.
  }
}

function initialLocale(): Locale {
  const locale = readPreference(LOCALE_KEY) ?? readPreference('kaj-site-language')
  return locale && Object.hasOwn(languages, locale) ? locale as Locale : 'id'
}

function initialTheme(): Theme {
  const theme = document.documentElement.dataset.theme
  return theme === 'light' || theme === 'dark' ? theme : 'system'
}

const PreferencesContext = createContext<{
  locale: Locale
  setLocale: (locale: Locale) => void
  theme: Theme
  setTheme: (theme: Theme) => void
  t: Translate
} | null>(null)

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [locale, updateLocale] = useState(initialLocale)
  const [theme, updateTheme] = useState(initialTheme)

  useEffect(() => {
    document.documentElement.lang = locale
    document.querySelector('meta[name="description"]')?.setAttribute('content', t('LokaAI membantu tim menemukan jawaban dari sumber workspace. Baca panduan instalasi dan referensi API.'))
  }, [locale])

  function t(message: string, values?: Values) {
    const translation = (locale === 'id' ? message : catalogs[locale][message]) ?? message
    return values ? translation.replace(/\{(\w+)\}/g, (token, name: string) =>
      Object.hasOwn(values, name) ? String(values[name]) : token) : translation
  }

  function setLocale(value: Locale) {
    savePreference(LOCALE_KEY, value)
    updateLocale(value)
  }

  function setTheme(value: Theme) {
    if (value === 'system') delete document.documentElement.dataset.theme
    else document.documentElement.dataset.theme = value
    savePreference(THEME_KEY, value)
    updateTheme(value)
  }

  return (
    <PreferencesContext.Provider value={{ locale, setLocale, theme, setTheme, t }}>
      {children}
    </PreferencesContext.Provider>
  )
}

export function usePreferences() {
  const preferences = useContext(PreferencesContext)
  if (!preferences) throw new Error('PreferencesProvider is required')
  return preferences
}
