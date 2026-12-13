import { ArrowUpRight, BookOpen, ChevronDown, Globe2, Monitor, Moon, Sun } from 'lucide-react'
import { languages, usePreferences, type Locale, type Theme } from './preferences'
import { maintainerSite } from './projectLinks'

const themes = {
  light: { label: 'Terang', icon: Sun },
  dark: { label: 'Gelap', icon: Moon },
  system: { label: 'Sistem', icon: Monitor },
} as const

export function BrandMark({ size }: { size: number }) {
  return <img className="brand-mark" src="/branding/loka-icon.svg" alt="" width={size} height={size} />
}

export function Brand() {
  const { t } = usePreferences()
  return (
    <a className="brand" href="/" aria-label={t('LokaAI, beranda')}>
      <span className="brand-lockup" aria-hidden="true">
        <span className="brand-wordmark" />
        <span className="brand-suffix">AI</span>
      </span>
    </a>
  )
}

function PreferenceControls() {
  const { t, locale, setLocale, theme, setTheme } = usePreferences()
  const ThemeIcon = themes[theme].icon
  return (
    <div className="preferences" role="group" aria-label={t('Preferensi tampilan')}>
      <label className="preference language-preference">
        <Globe2 size={16} aria-hidden="true" />
        <span className="locale-code" lang={locale} aria-hidden="true">{languages[locale].short}</span>
        <ChevronDown className="locale-chevron" size={12} aria-hidden="true" />
        <select value={locale} onChange={(event) => setLocale(event.target.value as Locale)} aria-label={t('Bahasa')}>
          {Object.entries(languages).map(([code, { name }]) => <option key={code} lang={code} value={code}>{name}</option>)}
        </select>
      </label>
      <label className="preference theme-preference">
        <ThemeIcon size={17} aria-hidden="true" />
        <select value={theme} onChange={(event) => setTheme(event.target.value as Theme)} aria-label={t('Tema')}>
          {Object.entries(themes).map(([value, { label }]) => <option key={value} value={value}>{t(label)}</option>)}
        </select>
      </label>
    </div>
  )
}

export function Header({ isDocs }: { isDocs: boolean }) {
  const { t } = usePreferences()
  return (
    <header className="site-header">
      <div className="site-width header-inner">
        <Brand />
        <div className="header-actions">
          <nav className="header-nav" aria-label={t('Navigasi utama')}>
            <a className="header-text" href="/#fitur">{t('Fitur')}</a>
            <a className="header-text" href="/#konektor">{t('Konektor')}</a>
            <a className="header-text" href="/docs#instalasi">{t('Instalasi')}</a>
            <a className="button header-docs" href="/docs" aria-current={isDocs ? 'page' : undefined} aria-label={t('Dokumentasi API')}>
              <BookOpen size={15} aria-hidden="true" /> <span>{t('API Docs')}</span><ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </nav>
          <PreferenceControls />
        </div>
      </div>
    </header>
  )
}

export function Footer() {
  const { t } = usePreferences()
  return (
    <footer className="site-footer">
      <div className="site-width footer-inner">
        <div className="footer-brand">
          <Brand />
          <p className="footer-credit"><span lang="en">Powered by</span> <a href={maintainerSite}>siRizqi</a></p>
        </div>
        <nav aria-label={t('Tautan footer')}>
          <a href="/#tentang">{t('Tentang LokaAI')}</a>
          <a href="/docs#instalasi">{t('Instalasi')}</a>
          <a href="/docs">{t('Dokumentasi API')} <ArrowUpRight size={14} aria-hidden="true" /></a>
          <a href="/#faq">FAQ</a>
          <a href="/#hubungi-kami">{t('Hubungi Kami')}</a>
        </nav>
      </div>
    </footer>
  )
}
