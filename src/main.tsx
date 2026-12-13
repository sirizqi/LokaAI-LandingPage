import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/manrope/wght.css'
import '@fontsource-variable/dm-sans/wght.css'
import { Header, Footer } from './site'
import { Landing } from './Landing'
import { PreferencesProvider, usePreferences } from './preferences'
import './styles.css'

const Documentation = lazy(() => import('./Documentation'))
const path = window.location.pathname.replace(/\/+$/, '') || '/'
const isDocs = path === '/docs'

function Site() {
  const { t } = usePreferences()
  return (
    <>
      <a className="skip-link" href="#main-content">{t('Lewati ke konten')}</a>
      <Header isDocs={isDocs} />
      {isDocs ? (
        <Suspense fallback={<main className="loading" id="main-content" aria-busy="true">{t('Memuat dokumentasi…')}</main>}>
          <Documentation />
        </Suspense>
      ) : path === '/' ? <Landing /> : (
        <main className="loading" id="main-content">
          <h1>{t('Halaman tidak ditemukan')}</h1>
          <a className="button primary" href="/">{t('Kembali ke beranda')}</a>
        </main>
      )}
      <Footer />
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PreferencesProvider><Site /></PreferencesProvider>
  </StrictMode>,
)
