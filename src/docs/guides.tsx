import { usePreferences } from '../preferences'
import { connectorGroups } from '../connectors'
import { backendRepository, frontendRepository, repositoryBase } from '../projectLinks'
import { ArrowRight, BookOpen, Cable, KeyRound, ListTree, MessagesSquare, Terminal } from 'lucide-react'
import { operationGroups, operations, spec } from './api'
import { Callout, CodeBlock, Localized } from './ui'

export const guides = [
  { id: 'pengantar', title: 'Pengantar', icon: BookOpen, keywords: 'overview workspace arsitektur mulai' },
  { id: 'instalasi', title: 'Instalasi', icon: Terminal, keywords: 'docker compose vite setup env postgres opencode frontend backend' },
  { id: 'autentikasi', title: 'Autentikasi', icon: KeyRound, keywords: 'login akses bearer token sesi admin email kata sandi' },
  { id: 'alur-chat', title: 'Alur percakapan', icon: MessagesSquare, keywords: 'sse streaming done failed idempotensi riwayat chat pin sematkan rename bahasa language preferred_language' },
  { id: 'konektor', title: 'Sumber pengetahuan', icon: Cable, keywords: `mcp rag konektor model ai ${connectorGroups.flatMap(({ platforms }) => platforms.map(({ name }) => name)).join(' ')}` },
  { id: 'referensi', title: 'Daftar endpoint', icon: ListTree, keywords: 'openapi api referensi endpoint download' },
] as const

export type GuideId = typeof guides[number]['id']

export function GuideCards() {
  const { t } = usePreferences()
  return (
    <div className="guide-grid">
      {guides.slice(1).map(({ id, title, icon: Icon }) => (
        <a href={`#${id}`} key={id}><Icon size={19} aria-hidden="true" /> {t(title)}<ArrowRight size={16} aria-hidden="true" /></a>
      ))}
    </div>
  )
}

export function Method({ value }: { value: string }) {
  return <span className={`method method-${value.toLowerCase()}`}>{value}</span>
}

function Introduction() {
  const { t } = usePreferences()
  return (
    <>
      <p className="docs-lede">{t('LokaAI menjawab pertanyaan tentang workspace dari sumber yang dikonfigurasi admin. API menangani akun, percakapan, konektor, dan konfigurasi agent.')}</p>
      <Callout>{t('Dokumentasi ini memakai salinan OpenAPI dari kode backend. Semua contoh bersifat statis.')}</Callout>
      <h2>{t('Arsitektur')}</h2>
      <ul className="prose-list">
        <li><Localized message={'{0} menyajikan chat pengguna dan panel admin. Frontend aplikasi meneruskan path relatif {1} ke backend.'} parts={[<strong>React</strong>, <code>/api</code>]} /></li>
        <li><Localized message={'{0} menangani autentikasi, riwayat, aktivitas, dan pengaturan workspace.'} parts={[<strong>{t('FastAPI dan PostgreSQL')}</strong>]} /></li>
        <li><Localized message={'{0} menjalankan agent dan model AI, sedangkan konektor mengambil bukti dari sumber yang aktif.'} parts={[<strong>OpenCode</strong>]} /></li>
      </ul>
      <h2>{t('Mulai di sini')}</h2>
      <GuideCards />
    </>
  )
}

function Installation() {
  const { t } = usePreferences()
  return (
    <>
      <p className="docs-lede"><Localized message={'Siapkan Docker dengan Compose yang mendukung {0} (v2.20.0 atau lebih baru). Simpan {1} dan {2} sebagai folder sejajar.'} parts={[<code>include</code>, <code>{backendRepository}</code>, <code>{frontendRepository}</code>]} /></p>
      <Callout>{t('Jalankan panduan ini setelah kedua repositori menyediakan kode aplikasi dan docker-compose.yml, serta repositori backend menyediakan .env.example.')}</Callout>
      <h2>{t('1. Unduh kode aplikasi')}</h2>
      <ul className="prose-list">
        <li>{t('Backend')} · <a href={`${repositoryBase}/${backendRepository}`}>{backendRepository}</a></li>
        <li>{t('Frontend')} · <a href={`${repositoryBase}/${frontendRepository}`}>{frontendRepository}</a></li>
      </ul>
      <CodeBlock title={t('Terminal · salin repositori')} code={`git clone ${repositoryBase}/${backendRepository}.git
git clone ${repositoryBase}/${frontendRepository}.git`} />
      <h2>{t('2. Siapkan konfigurasi backend')}</h2>
      <CodeBlock title={t('Terminal · konfigurasi backend')} code={`cd ${backendRepository}
test -f .env || cp .env.example .env`} />
      <dl className="field-list">
        <div><dt><Localized message={'{0} dan {1}'} parts={[<code>POSTGRES_PASSWORD</code>, <code>OPENCODE_PASSWORD</code>]} /></dt><dd>{t('Kata sandi untuk tiap layanan.')}</dd></div>
        <div><dt><Localized message={'{0} dan {1}'} parts={[<code>ADMIN_TOKEN</code>, <code>KNOWLEDGE_CONFIG_TOKEN</code>]} /></dt><dd>{t('Buat dua nilai acak yang berbeda untuk login admin dan komunikasi internal FastAPI–MCP.')}</dd></div>
        <div><dt><code>ADMIN_SECRET_KEY</code></dt><dd>{t('Kunci enkripsi kredensial konektor. Simpan kunci yang sama bersama cadangan PostgreSQL.')}</dd></div>
      </dl>
      <p><Localized message={'Gunakan nilai yang dihasilkan oleh perintah berikut untuk mengisi {0} di backend, lalu isi juga kata sandi tiap layanan.'} parts={[<code>.env</code>]} /></p>
      <CodeBlock title={t('Terminal · buat token dan kunci')} code={`docker run --rm python:3.13-alpine python -c '
import base64, secrets

print("ADMIN_TOKEN=" + secrets.token_urlsafe(48))
print("KNOWLEDGE_CONFIG_TOKEN=" + secrets.token_urlsafe(48))
print("ADMIN_SECRET_KEY=" + base64.urlsafe_b64encode(secrets.token_bytes(32)).decode())
'`} />
      <h2>{t('3. Jalankan frontend dan backend')}</h2>
      <p>{t('Compose frontend mengikutsertakan konfigurasi backend. Lokasi berikut mengikuti nama dua repository pada panduan ini.')}</p>
      <CodeBlock title={t('Terminal · jalankan aplikasi')} code={`cd ../${frontendRepository}
export BACKEND_COMPOSE_FILE=../${backendRepository}/docker-compose.yml
docker compose config --quiet
docker compose up --build -d
docker compose ps`} />
      <p><Localized message={'Buka {0} untuk panel admin atau {1} untuk chat pengguna. Backend berdiri sendiri di port {2} secara bawaan. Gunakan {3} atau {4} jika port sudah dipakai.'} parts={[<code>http://localhost:3000/admin</code>, <code>http://localhost:3000/login</code>, <code>8000</code>, <code>FRONTEND_PORT</code>, <code>API_PORT</code>]} /></p>
      <p><Localized message={'Jika backend sudah terpasang, samakan {0} pada frontend agar layanan dan volume PostgreSQL yang sama dapat dipakai kembali.'} parts={[<code>COMPOSE_PROJECT_NAME</code>]} /></p>
      <h2>{t('4. Konfigurasikan workspace')}</h2>
      <ol className="prose-list">
        <li><Localized message={'Masuk ke admin dengan {0} dan buat akun pengguna.'} parts={[<code>ADMIN_TOKEN</code>]} /></li>
        <li><Localized message={'Nama aplikasi dan judul tab bawaan adalah {1}. Keduanya dapat diubah di menu {0}.'} parts={[<strong>Branding</strong>, <strong>LokaAI</strong>]} /></li>
        <li><Localized message={'Hubungkan sumber dari menu {0} dan periksa cakupannya.'} parts={[<strong>{t('Konektor')}</strong>]} /></li>
        <li><Localized message={'Hubungkan provider di {0}, pilih model, lalu sesuaikan {1} dengan ruang lingkup workspace.'} parts={[<strong>{t('Model AI')}</strong>, <strong>{t('Agent')}</strong>]} /></li>
      </ol>
      <h2>{t('Pengembangan frontend aplikasi')}</h2>
      <p><Localized message={'Dengan backend berjalan di port 8000, gunakan perintah berikut di repository frontend. Atur {0} jika port backend berbeda.'} parts={[<code>CHAT_BACKEND_URL</code>]} /></p>
      <CodeBlock title={t('Terminal · frontend aplikasi')} code={`npm ci
npm run dev`} />
    </>
  )
}

function Authentication() {
  const { t } = usePreferences()
  return (
    <>
      <p className="docs-lede">{t('Workspace menyediakan sesi pengguna untuk chat dan sesi admin untuk mengelola workspace. Aplikasi menyimpan sesi di tab dan backend dapat mencabutnya saat logout.')}</p>
      <h2>{t('Sesi pengguna')}</h2>
      <p><Localized message={'Kirim email dan kata sandi ke {0}, atau tukar token chat melalui {1}. Hasilnya memuat {2} dan {3}. Sesi berlaku tujuh hari.'} parts={[<a href="#endpoint-post-auth-login"><code>POST /auth/login</code></a>, <a href="#endpoint-post-auth-token-login"><code>POST /auth/token/login</code></a>, <code>access_token</code>, <code>expires_at</code>]} /></p>
      <h2>{t('Sesi admin')}</h2>
      <p><Localized message={'Gunakan {0} dengan {1}. Sesi admin berlaku 24 jam dan dapat dipakai untuk administrasi maupun chat admin.'} parts={[<a href="#endpoint-post-auth-admin-login"><code>POST /auth/admin/login</code></a>, <code>ADMIN_TOKEN</code>]} /></p>
      <CodeBlock title={t('Header HTTP')} code="Authorization: Bearer <access_token>" />
      <h2>{t('Jenis akses')}</h2>
      <dl className="field-list">
        <div><dt><code>ChatBearer</code></dt><dd>{t('Sesi pengguna atau admin untuk chat. Endpoint pertukaran token menerima token chat pada header Bearer.')}</dd></div>
        <div><dt><code>AdminBearer</code></dt><dd><Localized message={'Sesi admin untuk endpoint administrasi. Integrasi yang sudah memakai {0} tetap dapat memakainya pada {1}.'} parts={[<code>ADMIN_TOKEN</code>, <code>/admin/*</code>]} /></dd></div>
      </dl>
      <Callout>{t('Riwayat chat terpisah per akun. Konektor menggunakan akses bersama yang dikonfigurasi admin untuk workspace.')}</Callout>
    </>
  )
}

export const sseExample = `event: done
data: {"status":"completed","answer":"Baca panduan onboarding tim.","sources":["https://example.com/panduan"],"model":null,"reply_type":"answer"}`

function ChatFlow() {
  const { t } = usePreferences()
  return (
    <>
      <p className="docs-lede">{t('Alur chat memisahkan pengiriman pertanyaan dari penerimaan jawaban. FastAPI mengembalikan hasil akhir melalui Server-Sent Events (SSE).')}</p>
      <ol className="prose-list">
        <li><Localized message={'{0} lewat {1}. Simpan ID percakapan yang dikembalikan.'} parts={[<strong>{t('Buat percakapan')}</strong>, <a href="#endpoint-post-conversations"><code>POST /conversations</code></a>]} /></li>
        <li><Localized message={'{0} dengan {1}. Respons {2} memuat ID giliran dan {3}.'} parts={[<strong>{t('Kirim pertanyaan')}</strong>, <a href="#endpoint-post-conversations-conversation_id-turns"><code>POST /conversations/&#123;conversation_id&#125;/turns</code></a>, <code>202</code>, <code>events_url</code>]} /></li>
        <li><Localized message={'{0} dari {1} dengan streaming {2} agar header Bearer bisa dikirim. Tampilkan status pemrosesan sampai event terminal diterima.'} parts={[<strong>{t('Ikuti stream')}</strong>, <code>events_url</code>, <code>fetch()</code>]} /></li>
        <li><Localized message={'{0} dengan {1}. Gunakan {2} dan {3} untuk paginasi.'} parts={[<strong>{t('Ambil riwayat')}</strong>, <a href="#endpoint-get-conversations-conversation_id-turns"><code>GET /conversations/&#123;conversation_id&#125;/turns</code></a>, <code>limit</code>, <code>offset</code>]} /></li>
      </ol>
      <h2>{t('Contoh event akhir')}</h2>
      <CodeBlock title={t('SSE · text/event-stream')} code={sseExample} />
      <p><Localized message={'Event {0} memuat jawaban, rujukan, model, dan jenis balasan. Nilai {1} meliputi {2}, {3}, {4}, {5}, dan {6}. Riwayat lama bisa memiliki nilai {7}.'} parts={[<code>done</code>, <code>reply_type</code>, <code>answer</code>, <code>clarification</code>, <code>unverified</code>, <code>greeting</code>, <code>out_of_scope</code>, <code>null</code>]} /></p>
      <p><Localized message={'Event {0} memuat {1} dan {2}. Untuk {3}, runtime dapat memberikan {4} dalam UTC.'} parts={[<code>failed</code>, <code>code</code>, <code>message</code>, <code>model_rate_limited</code>, <code>retry_at</code>]} /></p>
      <h2>{t('Sambungkan ulang dan coba lagi')}</h2>
      <p><Localized message={'Jika stream terputus, buka kembali {0} yang sama untuk membaca hasil. Gunakan UUID {1} yang sama saat mengirim ulang pertanyaan identik. Satu giliran bisa berjalan pada setiap percakapan. Setelah kegagalan terminal, gunakan ID baru untuk memulai giliran baru.'} parts={[<code>events_url</code>, <code>request_id</code>]} /></p>
      <h2>{t('Judul, sematan, dan penghapusan')}</h2>
      <p><Localized message={'Gunakan {0} untuk mengubah judul atau sematan percakapan. Gunakan {1} untuk menyematkan pertanyaan beserta jawabannya. Percakapan yang disematkan muncul teratas, dan {2} menyaring riwayat ke pesan yang disematkan.'} parts={[<a href="#endpoint-patch-conversations-conversation_id">{t('Ubah judul atau sematan percakapan')}</a>, <a href="#endpoint-patch-conversations-conversation_id-turns-turn_id">{t('Ubah sematan pesan')}</a>, <code>pinned_only=true</code>]} /></p>
      <p>{t('Penghapusan oleh pengguna menyembunyikan pesan atau percakapan dari riwayat dan konteks chat berikutnya. Admin masih dapat meninjau dan menghapusnya secara permanen. Penghapusan di chat admin sendiri bersifat permanen.')}</p>
      <h2>{t('Bahasa jawaban')}</h2>
      <p><Localized message={'Dalam mode otomatis, asisten memakai bahasa pertanyaan yang terdeteksi. Jika tidak terdeteksi, klien dapat mengirim {0} sebagai bahasa cadangan. Admin dapat menetapkan bahasa tetap melalui kebijakan {1}.'} parts={[<code>preferred_language</code>, <code>language</code>]} /></p>
      <p><Localized message={'Frontend dapat menampilkan teks secara bertahap setelah event {0} diterima. Pengguna dapat langsung membuka jawaban lengkap.'} parts={[<code>done</code>]} /></p>
    </>
  )
}

function Connectors() {
  const { locale, t } = usePreferences()
  const formatList = new Intl.ListFormat(locale)
  return (
    <>
      <p className="docs-lede">{t('Workspace dapat menggunakan konektor, konteks langsung, dan dokumen RAG sebagai sumber jawaban agent.')}</p>
      <h2>{t('Konektor workspace')}</h2>
      <p><Localized message={'Dari {0}, pilih platform, isi kredensial dan cakupan, lalu gunakan {1}. Buat beberapa koneksi untuk platform yang sama jika tim memerlukan cakupan berbeda.'} parts={[<strong>{t('Admin → Konektor')}</strong>, <strong>{t('Uji koneksi')}</strong>]} /></p>
      <ul className="prose-list">
        {connectorGroups.map(({ id, title, platforms }) => (
          <li key={id}><strong>{t(title)}</strong> · {formatList.format(platforms.map(({ name }) => name))}</li>
        ))}
      </ul>
      <p><Localized message={'Baca {0} untuk mengetahui kolom konfigurasi setiap platform dan koneksi yang sudah dibuat.'} parts={[<a href="#endpoint-get-admin-connector-platforms">{t('Katalog platform')}</a>]} /></p>
      <h2>AFFiNE</h2>
      <p>{t('Buat kredensial MCP baca-saja di AFFiNE. Pilih AFFiNE di menu Konektor LokaAI, masukkan URL MCP workspace dan token, lalu simpan dan uji koneksi.')}</p>
      <h2>{t('Konteks langsung dan RAG')}</h2>
      <p><Localized message={'Konteks langsung cocok untuk teks stabil dengan URL sumber, pemilik, dan tanggal pembaruan. Untuk RAG, indeks dokumen lewat {0} agar backend dapat mengambil potongan relevan dari PostgreSQL.'} parts={[<strong>{t('Dokumen RAG')}</strong>]} /></p>
      <h2>{t('MCP eksternal')}</h2>
      <p><Localized message={'Gunakan server Streamable HTTP dengan tool pencarian yang menyatakan {0}. Hasil tool menyediakan {1}, {2}, dan {3}. Atur sumber real-time yang tersedia untuk pengguna melalui kebijakan agent.'} parts={[<code>readOnlyHint: true</code>, <code>title</code>, <code>url</code>, <code>content</code>]} /></p>
      <Callout>{t('Berikan akses baca hanya untuk proyek dan dokumen yang memang boleh dipakai oleh seluruh pengguna chat workspace.')}</Callout>
    </>
  )
}

function EndpointIndex() {
  const { t } = usePreferences()
  function downloadSpec() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(spec, null, 2)], { type: 'application/json' }))
    const link = window.document.createElement('a')
    link.href = url
    link.download = 'openapi.json'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <>
      <p className="docs-lede">{t('Telusuri {count} operasi API versi {version} berdasarkan area produk.', { count: operations.length, version: spec.info.version })}</p>
      <button className="button secondary" type="button" onClick={downloadSpec}>{t('Unduh OpenAPI JSON')}</button>
      {operationGroups.map((group) => (
        <section className="endpoint-index" key={group.label}>
          <h2>{t(group.label)}</h2>
          <ul>
            {group.operations.map((endpoint) => (
              <li key={endpoint.id}>
                <a href={`#${endpoint.id}`}><Method value={endpoint.method} /><span><strong>{t(endpoint.label)}</strong><code>{endpoint.path}</code></span><ArrowRight size={16} aria-hidden="true" /></a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}

export const guideContent = {
  pengantar: Introduction,
  instalasi: Installation,
  autentikasi: Authentication,
  'alur-chat': ChatFlow,
  konektor: Connectors,
  referensi: EndpointIndex,
}
