import { useState } from 'react'
import { usePreferences } from './preferences'
import { BrandMark } from './site'
import { connectorGroups } from './connectors'
import { Contact, FAQ } from './Support'
import {
  ArrowDown, ArrowRight, ArrowUpRight, BookOpen, ChevronsUpDown, CircleHelp, Code2, Database,
  FileText, Globe2, Link2, MessageSquare, MessagesSquare, PanelLeft, Pin, Plug, Plus, Search,
  Settings2, ShieldCheck, Sparkles, Terminal,
} from 'lucide-react'

const previewConnectorNames = new Set(['Outline', 'Linear', 'AFFiNE'])
const previewConnectors = connectorGroups.flatMap(({ platforms }) => platforms)
  .filter(({ name }) => previewConnectorNames.has(name))

const previews = [
  { id: 'chat', label: 'Percakapan', icon: MessageSquare },
  { id: 'connectors', label: 'Konektor', icon: Plug },
  { id: 'admin', label: 'Administrasi', icon: Settings2 },
] as const

type Preview = typeof previews[number]['id']

function ChatPreview() {
  const { t } = usePreferences()
  return (
    <div className="chat-preview">
      <div className="preview-question">{t('Bagaimana alur onboarding anggota tim baru?')}</div>
      <div className="preview-answer">
        <BrandMark size={29} />
        <div className="answer-copy">
          <h3>{t('Asisten Pengetahuan')}</h3>
          <p>{t('Mulai dari panduan onboarding di Outline, lalu cek daftar akses dan tugas minggu pertama di Azure DevOps.')}</p>
          <div className="preview-sources">
            <span><FileText size={13} /> {t('Panduan onboarding')}</span>
            <span><Link2 size={13} /> {t('Checklist minggu pertama')}</span>
            <span><Pin size={13} aria-hidden="true" /> {t('Disematkan')}</span>
          </div>
        </div>
      </div>
      <div className="preview-composer"><span>{t('Tanyakan tentang workspace…')}</span><span className="composer-icon"><ArrowRight size={15} /></span></div>
    </div>
  )
}

function ProductPreview() {
  const { t } = usePreferences()
  const [preview, setPreview] = useState<Preview>('chat')
  return (
    <figure className="product-preview" aria-label={t('Pratinjau LokaAI')}>
      <div className="preview-stage">
        <div className="preview-window" id="product-demo">
          <div className="window-header" aria-hidden="true">
            <div className="window-dots"><i /><i /><i /></div>
            <span><BrandMark size={15} /> LokaAI</span>
            <PanelLeft size={14} />
          </div>
          <div className="window-body">
            <div className="window-sidebar" aria-hidden="true">
              <div className="workspace-logo"><BrandMark size={25} /><strong>{t('Workspace')}</strong><ChevronsUpDown size={13} /></div>
              <div className="new-chat"><Plus size={14} /> {t('Percakapan baru')}</div>
              <div className="sidebar-search"><Search size={14} /> {t('Cari percakapan')}</div>
              <small>{t('RIWAYAT')}</small>
              <div className="sidebar-active"><Pin size={13} /> {t('Onboarding tim')}</div>
              <div><MessageSquare size={13} /> {t('Panduan workspace')}</div>
              <div className="sidebar-bottom"><CircleHelp size={14} /> {t('Bantuan')}</div>
            </div>
            <div className="window-content" aria-live="polite">
              <div className="window-content-header">
                <span>{preview === 'chat' ? t('Onboarding tim') : t(previews.find(({ id }) => id === preview)!.label)}</span>
                <span className="demo-label"><i /> {t('Contoh workspace')}</span>
              </div>
              {preview === 'chat' ? <ChatPreview /> : (
                <div className="preview-list">
                  <h3>{t(preview === 'connectors' ? 'Sumber workspace' : 'Pengaturan workspace')}</h3>
                  {preview === 'connectors' ? previewConnectors.map(({ name, asset }) => (
                    <div key={name}><img src={`/connectors/${asset}`} width="20" height="20" alt="" /><span>{name}</span><small>{t('Contoh koneksi')}</small></div>
                  )) : (
                    <>
                      <div><ShieldCheck size={20} /><span>{t('Pengguna')}</span><small>{t('Akun dan sesi')}</small></div>
                      <div><Sparkles size={20} /><span>{t('Agent')}</span><small>{t('Cakupan dan instruksi')}</small></div>
                      <div><Database size={20} /><span>{t('Dokumen RAG')}</span><small>{t('Indeks pengetahuan')}</small></div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <figcaption className="preview-controls">
        <span>{t('Jelajahi pratinjau')}</span>
        <div role="group" aria-label={t('Pilih tampilan pratinjau')}>
          {previews.map(({ id, label, icon: Icon }) => (
            <button type="button" aria-controls="product-demo" aria-pressed={preview === id} onClick={() => setPreview(id)} key={id}>
              <Icon size={15} aria-hidden="true" /> {t(label)}
            </button>
          ))}
        </div>
      </figcaption>
    </figure>
  )
}

const features = [
  { icon: MessagesSquare, title: 'Tanya dengan konteks', text: 'Ajukan pertanyaan seputar workspace dan lanjutkan dari riwayat percakapan. Buka rujukan yang menyertai jawaban untuk memeriksa konteksnya.', href: '/docs#alur-chat', link: 'Pelajari alur chat' },
  { icon: Plug, title: 'Hubungkan sumber tim', text: 'Gunakan konektor, konteks langsung, atau pencarian dokumen RAG untuk membawa pengetahuan tim ke dalam percakapan.', href: '/docs#konektor', link: 'Lihat panduan konektor' },
  { icon: ShieldCheck, title: 'Kelola workspace', text: 'Atur akun dan token pengguna, pilih model AI, sesuaikan kebijakan agent, dan pantau penggunaan dari panel admin.', href: '/docs#autentikasi', link: 'Pelajari akses workspace' },
]

export function Landing() {
  const { t } = usePreferences()
  return (
    <main id="main-content">
      <section className="hero" aria-labelledby="hero-heading">
        <div className="site-width hero-inner">
          <p className="eyebrow hero-eyebrow"><span /> {t('ASISTEN PENGETAHUAN WORKSPACE')}</p>
          <h1 id="hero-heading">{t('Rumah bagi')} <em>{t('pengetahuan produk.')}</em></h1>
          <p className="hero-tagline">{t('Bukan cuma apa, tapi juga kenapa.')}</p>
          <p className="hero-description">{t('Tanyakan tentang fitur, keputusan, atau proses produk. Temukan jawaban beserta rujukan dari dokumen dan alat kerja tim.')}</p>
          <div className="hero-actions">
            <a className="button primary" href="/docs#instalasi"><Terminal size={18} aria-hidden="true" /> {t('Mulai instalasi')} <ArrowRight size={16} aria-hidden="true" /></a>
            <a className="button secondary" href="/docs"><BookOpen size={17} aria-hidden="true" /> {t('Dokumentasi API')}</a>
          </div>
          <ProductPreview />
        </div>
      </section>

      <section className="site-width feature-section" id="fitur">
        <div className="section-intro">
          <p className="eyebrow"><span /> {t('FITUR')}</p>
          <h2>{t('Dari pertanyaan')}<br />{t('ke sumbernya.')}</h2>
          <p>{t('Cari informasi yang tersebar di beberapa alat kerja, langsung dari satu percakapan.')}</p>
        </div>
        <div className="feature-grid">
          {features.map(({ icon: Icon, title, text, href, link }) => (
            <article className="feature-card" key={title}>
              <span className="feature-icon"><Icon size={22} aria-hidden="true" /></span>
              <h3>{t(title)}</h3>
              <p>{t(text)}</p>
              <a href={href}>{t(link)} <ArrowUpRight size={15} aria-hidden="true" /></a>
            </article>
          ))}
        </div>
        <dl className="chat-highlights">
          <div>
            <dt><Pin size={19} aria-hidden="true" /> {t('Simpan percakapan penting')}</dt>
            <dd>{t('Ubah judul percakapan, sematkan chat di urutan teratas, dan buka kembali tanya jawab penting dari daftar pesan yang disematkan.')}</dd>
          </div>
          <div>
            <dt><Globe2 size={19} aria-hidden="true" /> {t('Jawaban dalam bahasa tim')}</dt>
            <dd>{t('Gunakan antarmuka dalam tujuh bahasa. Asisten mengikuti bahasa pertanyaan secara bawaan, dan admin dapat menetapkan satu bahasa jawaban.')}</dd>
          </div>
        </dl>
      </section>

      <section className="connector-section" id="konektor">
        <div className="site-width connector-inner">
          <div className="section-intro">
            <p className="eyebrow"><span /> {t('KONEKTOR')}</p>
            <h2>{t('Terhubung ke')}<br />{t('alat kerja tim.')}</h2>
            <p>{t('Tentukan proyek, board, atau sumber yang dapat dibaca workspace. Tambahkan MCP Streamable HTTP untuk sumber lain.')}</p>
            <a className="inline-link" href="/docs#konektor">{t('Cara menghubungkan sumber')} <ArrowUpRight size={15} aria-hidden="true" /></a>
          </div>
          <div className="connector-catalog">
            {connectorGroups.map(({ id, title, platforms }) => (
              <section key={id} aria-labelledby={`connectors-${id}`}>
                <h3 id={`connectors-${id}`}>{t(title)}</h3>
                <ul className="connector-grid">
                  {platforms.map(({ name, asset }) => (
                    <li key={name}><img src={`/connectors/${asset}`} width="23" height="23" loading="lazy" alt="" />{name}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </section>

      <section className="site-width story-section" id="tentang" aria-labelledby="story-heading">
        <div className="section-intro">
          <h2 id="story-heading">{t('Tentang LokaAI')}</h2>
        </div>
        <div className="story-copy">
          <p>{t('Setiap produk punya cerita tentang fitur yang dibuat, keputusan yang membentuknya, dan alasan di balik semuanya. Tapi cerita itu sering tercecer di dokumen lama, thread chat, dan kepala orang-orang yang suatu hari berpindah tim.')}</p>
          <p>{t('Akibatnya, pertanyaan yang sama terus berulang.')} <em>{t('Fitur ini kenapa begini? Siapa yang memutuskan? Terakhir berubah kapan?')}</em></p>
          <p>{t('LokaAI hadir untuk menjawabnya. Dalam bahasa Sanskerta, loka berarti dunia, tempat semua hidup berdampingan. Visi kami adalah memberi pengetahuan produk satu rumah. Dengan AI, tim bisa bertanya dan mendalami alasan di balik keputusan produk.')}</p>
          <p>{t('Dengan LokaAI, PM, engineer, desainer, hingga tim CS berbagi pemahaman yang sama dan bisa meneruskan konteks produk saat orang berpindah tim.')}</p>
        </div>
      </section>

      <section className="site-width install-section" id="instalasi">
        <div className="install-card">
          <div>
            <p className="eyebrow"><Code2 size={15} aria-hidden="true" /> {t('PANDUAN DEVELOPER')}</p>
            <h2>{t('Siapkan workspace Anda.')}</h2>
            <p>{t('Jalankan frontend dan backend dengan Docker Compose, lalu atur akun, konektor, dan model AI dari panel admin.')}</p>
          </div>
          <div className="install-actions">
            <a className="button primary" href="/docs#instalasi">{t('Panduan instalasi')} <ArrowRight size={16} aria-hidden="true" /></a>
            <a className="button secondary" href="/docs#referensi">{t('Lihat endpoint')} <ArrowDown size={16} aria-hidden="true" /></a>
          </div>
        </div>
      </section>
      <FAQ />
      <Contact />
    </main>
  )
}
