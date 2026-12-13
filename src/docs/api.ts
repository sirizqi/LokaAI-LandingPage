import document from '../data/openapi.json'

export type Schema = {
  $ref?: string
  type?: string
  format?: string
  title?: string
  description?: string
  default?: unknown
  example?: unknown
  examples?: unknown[]
  enum?: unknown[]
  anyOf?: Schema[]
  oneOf?: Schema[]
  additionalProperties?: Schema | boolean
  properties?: Record<string, Schema>
  required?: string[]
  items?: Schema
  minimum?: number
  maximum?: number
  minLength?: number
  maxLength?: number
  pattern?: string
}

type Media = { schema?: Schema; example?: unknown }
type Response = { description?: string; content?: Record<string, Media>; headers?: Record<string, { description?: string; schema?: Schema }> }
type Parameter = { name: string; in: string; required?: boolean; description?: string; schema?: Schema }
type Operation = {
  operationId: string
  summary: string
  description?: string
  parameters?: Parameter[]
  requestBody?: { required?: boolean; content: Record<string, Media> }
  responses: Record<string, Response>
  security?: Record<string, string[]>[]
}

export const spec = document as unknown as {
  info: { title: string; version: string }
  paths: Record<string, Record<string, Operation>>
  components: { schemas: Record<string, Schema> }
}

const groups = [
  ['Workspace', (path: string) => path === '/settings' || path === '/health'],
  ['Autentikasi & profil', (path: string) => path.startsWith('/auth/') || path === '/me'],
  ['Percakapan', (path: string) => path.startsWith('/conversations')],
  ['Pengguna & aktivitas', (path: string) => /^\/admin\/(users|activity|analytics)(\/|$)/.test(path)],
  ['Konektor & branding', (path: string) => /^\/admin\/(connector|branding)/.test(path)],
  ['Agent & dokumen RAG', (path: string) => path.startsWith('/admin/agents')],
  ['Model AI & harness', (path: string) => /^\/admin\/(ai|harness)(\/|$)/.test(path)],
] as const

const labels: Record<string, string> = {
  'GET /settings': 'Pengaturan publik workspace',
  'GET /health': 'Status backend',
  'POST /auth/login': 'Masuk dengan email',
  'POST /auth/token/login': 'Tukar token chat',
  'DELETE /auth/session': 'Akhiri sesi pengguna',
  'POST /auth/admin/login': 'Masuk sebagai admin',
  'DELETE /auth/admin/session': 'Akhiri sesi admin',
  'GET /me': 'Profil sesi chat',
  'GET /conversations': 'Daftar percakapan',
  'POST /conversations': 'Buat percakapan',
  'PATCH /conversations/{conversation_id}': 'Ubah judul atau sematan percakapan',
  'DELETE /conversations/{conversation_id}': 'Hapus percakapan',
  'GET /conversations/{conversation_id}/turns': 'Riwayat giliran chat',
  'POST /conversations/{conversation_id}/turns': 'Kirim pertanyaan',
  'PATCH /conversations/{conversation_id}/turns/{turn_id}': 'Ubah sematan pesan',
  'DELETE /conversations/{conversation_id}/turns/{turn_id}': 'Hapus pesan',
  'GET /conversations/{conversation_id}/turns/{turn_id}/events': 'Ikuti jawaban melalui SSE',
  'GET /admin/users': 'Daftar pengguna',
  'POST /admin/users': 'Buat akun pengguna',
  'PATCH /admin/users/{user_id}': 'Ubah akun pengguna',
  'DELETE /admin/users/{user_id}': 'Hapus akses pengguna',
  'GET /admin/users/{user_id}/conversations': 'Percakapan pengguna',
  'GET /admin/users/{user_id}/conversations/{conversation_id}/turns': 'Riwayat chat pengguna',
  'DELETE /admin/users/{user_id}/conversations/{conversation_id}': 'Hapus permanen percakapan pengguna',
  'DELETE /admin/users/{user_id}/conversations/{conversation_id}/turns/{turn_id}': 'Hapus permanen pesan pengguna',
  'POST /admin/users/{user_id}/token': 'Terbitkan token chat',
  'DELETE /admin/users/{user_id}/token': 'Cabut token chat',
  'GET /admin/activity': 'Log aktivitas',
  'GET /admin/analytics': 'Analitik workspace',
  'PUT /admin/branding': 'Ubah branding workspace',
  'GET /admin/connectors': 'Daftar koneksi',
  'GET /admin/connector-platforms': 'Katalog platform',
  'PUT /admin/connectors/{name}': 'Simpan konfigurasi koneksi',
  'PATCH /admin/connectors/{name}': 'Ubah koneksi inti',
  'DELETE /admin/connectors/{name}': 'Hapus konfigurasi koneksi',
  'POST /admin/connectors/{name}/test': 'Uji akses baca koneksi',
  'DELETE /admin/connectors/{name}/override': 'Hapus koneksi inti',
  'GET /admin/agents': 'Daftar konfigurasi agent',
  'PUT /admin/agents/{agent_id}': 'Ubah pengaturan agent',
  'DELETE /admin/agents/{agent_id}/override': 'Pulihkan pengaturan agent',
  'GET /admin/agents/product-knowledge/documents': 'Daftar dokumen RAG',
  'POST /admin/agents/product-knowledge/documents': 'Tambah dokumen RAG',
  'GET /admin/agents/product-knowledge/documents/{document_id}': 'Baca dokumen RAG',
  'PUT /admin/agents/product-knowledge/documents/{document_id}': 'Perbarui dokumen RAG',
  'DELETE /admin/agents/product-knowledge/documents/{document_id}': 'Hapus dokumen RAG',
  'GET /admin/ai': 'Opsi provider dan model',
  'PUT /admin/ai/model': 'Simpan model aktif',
  'DELETE /admin/ai/model': 'Pulihkan model deployment',
  'POST /admin/ai/model/test': 'Uji akses model',
  'POST /admin/ai/providers/{integration_id}/key': 'Sambungkan API key provider',
  'POST /admin/ai/providers/{integration_id}/oauth': 'Mulai login provider',
  'GET /admin/ai/providers/{integration_id}/oauth/{attempt_id}': 'Status login provider',
  'DELETE /admin/ai/providers/{integration_id}/oauth/{attempt_id}': 'Batalkan login provider',
  'POST /admin/ai/providers/{integration_id}/oauth/{attempt_id}/complete': 'Selesaikan login provider',
  'GET /admin/ai/routers': 'Daftar router AI',
  'PUT /admin/ai/routers/{slug}': 'Simpan router AI',
  'DELETE /admin/ai/routers/{slug}': 'Hapus router AI',
  'GET /admin/harness': 'Status harness dan MCP',
}

type Detail = { description: string; errors?: Record<string, string>; requestExample?: unknown; responseExample?: unknown }

const conversationExample = {
  id: '00000000-0000-4000-8000-000000000001',
  title: 'Onboarding',
  created_at: '2026-01-01T09:00:00Z',
  pinned_at: null,
  deleted_at: null,
}

export const details: Record<string, Detail> = {
  'GET /settings': { description: 'Membaca branding publik, termasuk nama aplikasi dan asisten, judul dan deskripsi sidebar, ikon, judul tab, dan favicon.' },
  'GET /health': {
    description: 'Memeriksa apakah FastAPI dapat terhubung ke PostgreSQL dan runtime AI.',
    errors: { '503': 'Salah satu dependensi backend tidak tersedia.' },
    responseExample: { status: 'ok' },
  },
  'POST /auth/login': { description: 'Mengautentikasi pengguna dengan email dan kata sandi. Sesi chat berlaku tujuh hari.' },
  'POST /auth/token/login': { description: 'Menggunakan token chat dari header Authorization untuk memperoleh sesi pengguna baru selama tujuh hari.' },
  'POST /auth/admin/login': { description: 'Menukar token admin yang dikonfigurasi di deployment dengan sesi admin selama 24 jam.' },
  'GET /conversations': {
    description: 'Menampilkan percakapan yang masih aktif. Percakapan yang disematkan muncul pertama. Gunakan limit dan offset untuk paginasi.',
    responseExample: [conversationExample],
  },
  'POST /conversations': {
    description: 'Membuat percakapan dengan judul dan mengembalikan ID yang dipakai untuk membuka riwayat atau mengirim pertanyaan.',
    responseExample: conversationExample,
  },
  'PATCH /conversations/{conversation_id}': {
    description: 'Mengubah judul percakapan, status sematan, atau keduanya. Isi setidaknya salah satu field.',
    requestExample: { title: 'Onboarding tim', pinned: true },
    responseExample: { ...conversationExample, title: 'Onboarding tim', pinned_at: '2026-01-01T09:05:00Z' },
  },
  'GET /admin/users/{user_id}/conversations': {
    description: 'Menampilkan percakapan pengguna. Gunakan include_deleted=false untuk menyembunyikan percakapan yang dihapus lunak.',
    responseExample: [conversationExample],
  },
  'DELETE /conversations/{conversation_id}': {
    description: 'Menyembunyikan percakapan milik pengguna atau menghapus percakapan milik admin secara permanen.',
    errors: { '404': 'Percakapan tidak tersedia untuk sesi ini.', '409': 'Pemrosesan giliran masih berjalan.', '503': 'Sesi runtime belum dapat dihapus. Riwayat masih tersimpan.' },
  },
  'GET /conversations/{conversation_id}/turns': { description: 'Memuat riwayat dari yang terbaru. Gunakan pinned_only=true untuk pesan yang disematkan. Jawaban bernilai null selama proses atau setelah kegagalan.' },
  'PATCH /conversations/{conversation_id}/turns/{turn_id}': {
    description: 'Menyematkan atau melepas sematan pertanyaan dan jawabannya.',
    requestExample: { pinned: true },
  },
  'DELETE /conversations/{conversation_id}/turns/{turn_id}': {
    description: 'Menyembunyikan giliran dari riwayat pengguna dan konteks berikutnya. Pada chat admin, penghapusan bersifat permanen.',
  },
  'DELETE /admin/users/{user_id}/conversations/{conversation_id}': {
    description: 'Menghapus permanen percakapan pengguna, termasuk percakapan yang sebelumnya disembunyikan.',
  },
  'DELETE /admin/users/{user_id}/conversations/{conversation_id}/turns/{turn_id}': {
    description: 'Menghapus permanen pertanyaan dan jawaban pengguna.',
  },
  'POST /conversations/{conversation_id}/turns': {
    description: 'Menerima pertanyaan lalu mengembalikan ID giliran dan events_url. Pakai request_id yang sama saat mengirim ulang pertanyaan yang sama dalam percakapan yang sama.',
    errors: { '404': 'Percakapan tidak tersedia untuk sesi ini.', '409': 'Giliran lain berjalan atau request_id sudah dipakai untuk pertanyaan berbeda.' },
    requestExample: { question: 'Bagaimana proses onboarding?', request_id: '00000000-0000-4000-8000-000000000002', preferred_language: 'id' },
    responseExample: { id: '00000000-0000-4000-8000-000000000002', events_url: '/conversations/00000000-0000-4000-8000-000000000001/turns/00000000-0000-4000-8000-000000000002/events' },
  },
  'GET /conversations/{conversation_id}/turns/{turn_id}/events': {
    description: 'Mengalirkan SSE hingga event done atau failed. Hubungkan ulang ke URL yang sama untuk mengambil hasil akhir jika stream terputus.',
    errors: { '404': 'Percakapan atau giliran tidak tersedia untuk sesi ini.' },
  },
  'GET /admin/activity': { description: 'Membaca log terbaru dengan filter pengguna, peran, dan tindakan. Header X-Total-Count memuat jumlah entri setelah filter.' },
  'GET /admin/analytics': { description: 'Membaca ringkasan penggunaan, tren harian UTC, hasil jawaban, waktu respons, dan jumlah balasan per model.' },
  'POST /admin/users/{user_id}/token': { description: 'Menerbitkan atau merotasi token chat. Backend menampilkan token baru satu kali dan mempertahankan riwayat milik ID pengguna.' },
  'DELETE /admin/users/{user_id}': { description: 'Mencabut sesi dan token chat, lalu menghapus hash kata sandi. Identitas akun dan riwayat tetap tersedia untuk admin.' },
  'GET /admin/connector-platforms': { description: 'Menampilkan katalog platform, konfigurasi yang diperlukan, dan daftar koneksi per platform.' },
  'POST /admin/connectors/{name}/test': { description: 'Memeriksa akses baca konektor menggunakan verifier dan mencatat hasil pemeriksaan.' },
  'GET /admin/harness': { description: 'Menampilkan runtime AI yang dipakai, versi, dan status server MCP pada runtime.' },
}

const methods = ['get', 'post', 'put', 'patch', 'delete']
export const operations = Object.entries(spec.paths).flatMap(([path, entries]) =>
  Object.entries(entries).filter(([method]) => methods.includes(method)).map(([method, operation]) => {
    const key = `${method.toUpperCase()} ${path}`
    return {
      ...operation,
      method: method.toUpperCase(),
      path,
      key,
      id: `endpoint-${method}${path.replace(/[{}]/g, '').replaceAll('/', '-')}`,
      label: labels[key] ?? operation.summary,
      group: groups.find(([, matches]) => matches(path))?.[0] ?? 'Lainnya',
    }
  }),
)

export type ApiOperation = typeof operations[number]

export const operationGroups = [...groups.map(([label]) => label), 'Lainnya']
  .map((label) => ({ label, operations: operations.filter((operation) => operation.group === label) }))
  .filter((group) => group.operations.length > 0)

const namedExamples: Record<string, string | number> = {
  title: 'Onboarding', name: 'Nama contoh', email: 'user@example.com', password: '<password>',
  token: '<token>', api_key: '<api-key>', question: 'Bagaimana proses onboarding?',
  request_id: '00000000-0000-4000-8000-000000000002', user_id: 'user-demo', conversation_id: '00000000-0000-4000-8000-000000000001',
}

export function resolve(schema: Schema): Schema {
  return schema.$ref ? spec.components.schemas[schema.$ref.split('/').at(-1) ?? ''] ?? {} : schema
}

export function schemaType(schema: Schema): string {
  const variants = schema.anyOf ?? schema.oneOf
  if (variants) return variants.map(schemaType).join(' | ')
  if (schema.$ref) return schema.$ref.split('/').at(-1) ?? 'object'
  if (schema.items) return `array<${schemaType(schema.items)}>`
  return schema.format ? `${schema.type} · ${schema.format}` : schema.type ?? 'any'
}

export function sampleSchema(input: Schema, name = '', depth = 0): unknown {
  if (depth > 7) return null
  const schema = resolve(input)
  if (schema.example !== undefined) return schema.example
  if (schema.examples?.length) return schema.examples[0]
  if (schema.enum?.length) return schema.enum[0]
  if (schema.default !== undefined && schema.default !== null) return schema.default
  const variants = schema.anyOf ?? schema.oneOf
  const variant = variants?.find(({ type }) => type !== 'null')
  if (variant) return sampleSchema(variant, name, depth + 1)
  if (schema.properties) {
    return Object.fromEntries(Object.entries(schema.properties)
      .filter(([field]) => schema.required?.includes(field) || field === 'request_id')
      .map(([field, fieldSchema]) => [field, sampleSchema(fieldSchema, field, depth + 1)]))
  }
  if (schema.items) return [sampleSchema(schema.items, '', depth + 1)]
  if (schema.type === 'object') return {}
  if (schema.type === 'boolean') return true
  if (schema.type === 'integer' || schema.type === 'number') return schema.minimum ?? 0
  if (schema.type === 'null') return null
  if (schema.type !== 'string') return null
  if (namedExamples[name] !== undefined) return namedExamples[name]
  if (/token|password|secret|key/.test(name)) return `<${name}>`
  if (schema.format === 'uuid') return '00000000-0000-4000-8000-000000000001'
  if (schema.format === 'date-time') return '2026-01-01T09:00:00Z'
  if (schema.format === 'date') return '2026-01-01'
  if (schema.format === 'uri') return 'https://example.com/'
  return 'contoh'
}
