import { usePreferences } from './preferences'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, BookOpen, ChevronDown, Menu, Search, X } from 'lucide-react'
import { operationGroups, operations, spec } from './docs/api'
import { EndpointContent, EndpointExamples } from './docs/Endpoint'
import { guideContent, guides, Method } from './docs/guides'

function currentTopic() {
  return window.location.hash.slice(1) || 'pengantar'
}

export default function Documentation() {
  const { t } = usePreferences()
  const [topic, setTopic] = useState(currentTopic)
  const [query, setQuery] = useState('')
  const [navOpen, setNavOpen] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const hasNavigated = useRef(false)

  const endpoint = operations.find(({ id }) => id === topic)
  const guide = guides.find(({ id }) => id === topic) ?? guides[0]
  const Guide = guideContent[guide.id]
  const title = t(endpoint?.label ?? guide.title)

  useEffect(() => {
    function onHashChange() {
      if (currentTopic() === 'main-content') return
      hasNavigated.current = true
      setTopic(currentTopic())
      setNavOpen(false)
    }

    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useLayoutEffect(() => {
    document.title = `${title} · LokaAI API`
  }, [title])

  useLayoutEffect(() => {
    if (hasNavigated.current) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      heading.current?.focus({ preventScroll: true })
    }
  }, [topic])

  const normalize = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const terms = normalize(query.trim()).split(/\s+/).filter(Boolean)
  const matches = (text: string) => terms.every((term) => normalize(text).includes(term))
  const filteredGuides = guides.filter((item) => matches(`${t(item.title)} ${item.title} ${item.keywords}`))
  const filteredGroups = operationGroups.map((group) => ({
    label: group.label,
    operations: group.operations.filter((item) => matches(`${t(group.label)} ${group.label} ${item.method} ${item.path} ${t(item.label)} ${item.label} ${item.summary}`)),
  })).filter((group) => group.operations.length > 0)
  const resultCount = filteredGuides.length + filteredGroups.reduce((sum, group) => sum + group.operations.length, 0)

  return (
    <div className="docs-page">
      <div className="docs-width docs-layout">
        <aside className="docs-sidebar" aria-label={t('Navigasi dokumentasi')}>
          <div className="sidebar-title">
            <span><BookOpen size={18} aria-hidden="true" /> {t('Dokumentasi API')}</span>
            <button type="button" className="mobile-docs-toggle" aria-expanded={navOpen} aria-controls="docs-navigation" onClick={() => setNavOpen(!navOpen)} aria-label={t(navOpen ? 'Tutup navigasi' : 'Buka navigasi')}>
              {navOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </button>
          </div>
          <div className="docs-search">
            <Search size={16} aria-hidden="true" />
            <input ref={search} type="search" aria-label={t('Cari panduan atau endpoint')} placeholder={t('Cari panduan atau endpoint…')} value={query} onFocus={() => setNavOpen(true)} onChange={(event) => { setQuery(event.target.value); setNavOpen(true) }} />
            {query && <button type="button" onClick={() => { setQuery(''); search.current?.focus() }} aria-label={t('Hapus pencarian')}><X size={16} aria-hidden="true" /></button>}
          </div>
          <nav className={`docs-nav ${navOpen ? 'nav-open' : ''}`} id="docs-navigation" aria-label={t('Panduan dan endpoint')}>
            {terms.length > 0 && <p className="search-results" role="status">{resultCount ? t('Hasil ditemukan: {count}', { count: resultCount }) : t('Belum ada hasil. Coba kata kunci lain.')}</p>}
            {filteredGuides.length > 0 && <>
              <p className="nav-label">{t('PANDUAN')}</p>
              {filteredGuides.map(({ id, title, icon: Icon }) => (
                <a className="guide-nav-link" href={`#${id}`} aria-current={!endpoint && guide.id === id ? 'page' : undefined} onClick={() => setNavOpen(false)} key={id}>
                  <Icon size={16} aria-hidden="true" />{t(title)}
                </a>
              ))}
            </>}
            {filteredGroups.length > 0 && <p className="nav-label">{t('REFERENSI ENDPOINT')}</p>}
            {filteredGroups.map((group) => (
              <details className="nav-group" key={`${group.label}:${terms.length > 0}`} open={terms.length > 0 || group.label === endpoint?.group}>
                <summary>{t(group.label)}<ChevronDown size={15} aria-hidden="true" /></summary>
                {group.operations.map((item) => (
                  <a className="operation-nav-link" href={`#${item.id}`} aria-current={endpoint?.id === item.id ? 'page' : undefined} onClick={() => setNavOpen(false)} key={item.id}>
                    <Method value={item.method} /><span>{t(item.label)}</span>
                  </a>
                ))}
              </details>
            ))}
          </nav>
        </aside>
        <main className="docs-main" id="main-content" tabIndex={-1}>
          <div className="docs-reading">
            <div className="docs-breadcrumb">
              {endpoint ? <a href="#referensi"><ArrowLeft size={14} aria-hidden="true" /> {t('Daftar endpoint')}</a> : <span>{t('Panduan')}</span>}
              <span aria-hidden="true">/</span><span>{endpoint ? t(endpoint.group) : title}</span>
            </div>
            <h1 ref={heading} tabIndex={-1}>{title}</h1>
            {endpoint ? <EndpointContent key={endpoint.id} endpoint={endpoint} /> : <Guide key={guide.id} />}
          </div>
          {endpoint ? <EndpointExamples key={endpoint.id} endpoint={endpoint} /> : (
            <aside className="docs-aside guide-aside" aria-label={t('Informasi referensi')}>
              <div className="docs-meta">
                <p className="eyebrow"><span /> {t('REFERENSI API')}</p>
                <dl>
                  <div><dt>{t('Versi API')}</dt><dd>v{spec.info.version}</dd></div>
                  <div><dt>{t('Skema')}</dt><dd>OpenAPI</dd></div>
                  <div><dt>{t('Mode')}</dt><dd>{t('Baca saja')}</dd></div>
                </dl>
                <a href="#referensi">{t('Lihat daftar endpoint')} <span aria-hidden="true">↗</span></a>
              </div>
            </aside>
          )}
        </main>
      </div>
    </div>
  )
}
