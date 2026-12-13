import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { usePreferences } from './preferences'
import { backendRepository, frontendRepository, maintainerSite, repositoryBase } from './projectLinks'

const questions = [
  {
    question: 'Apa itu LokaAI?',
    answer: 'LokaAI adalah asisten AI untuk pengetahuan produk dan workspace. Tim bisa bertanya tentang fitur, keputusan, atau proses dan membuka rujukan dari sumber yang terhubung.',
  },
  {
    question: 'Bagaimana cara memasang LokaAI?',
    answer: 'Gunakan Docker Compose untuk menjalankan frontend dan backend. Setelah aplikasi berjalan, masuk sebagai admin untuk membuat akun, memilih model AI, dan menghubungkan sumber.',
    link: { href: '/docs#instalasi', label: 'Panduan instalasi' },
  },
  {
    question: 'Sumber apa yang bisa dihubungkan?',
    answer: 'Katalog mencakup platform seperti Outline, Notion, Azure DevOps, Linear, dan AFFiNE. Admin juga dapat menghubungkan MCP eksternal atau mengindeks dokumen untuk RAG.',
    link: { href: '/#konektor', label: 'Lihat katalog konektor' },
  },
  {
    question: 'Bahasa apa yang didukung?',
    answer: 'Antarmuka mendukung bahasa Indonesia, Inggris, Mandarin Sederhana, Jepang, Korea, Prancis, dan Spanyol. Asisten mengikuti bahasa pertanyaan secara bawaan. Admin juga bisa menetapkan bahasa jawaban.',
  },
  {
    question: 'Apa yang tersedia di dokumentasi API?',
    answer: 'Dokumentasi mencakup autentikasi, skema endpoint, contoh permintaan dan respons statis, serta unduhan OpenAPI.',
    link: { href: '/docs', label: 'Dokumentasi API' },
  },
]

export function FAQ() {
  const { t } = usePreferences()
  return (
    <section className="faq-section" id="faq" aria-labelledby="faq-heading">
      <div className="site-width support-layout">
        <div className="section-intro">
          <h2 id="faq-heading">FAQ</h2>
        </div>
        <div className="faq-list">
          {questions.map(({ question, answer, link }) => (
            <details key={question}>
              <summary>{t(question)} <ChevronDown size={18} aria-hidden="true" /></summary>
              <div className="faq-answer">
                <p>{t(answer)}</p>
                {link && <a className="inline-link" href={link.href}>{t(link.label)} <ArrowUpRight size={15} aria-hidden="true" /></a>}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Contact() {
  const { t } = usePreferences()
  return (
    <section className="site-width support-layout contact-section" id="hubungi-kami" aria-labelledby="contact-heading">
      <div className="section-intro">
        <h2 id="contact-heading">{t('Hubungi Kami')}</h2>
      </div>
      <div className="contact-content">
        <p>{t('Gunakan GitHub Issues untuk laporan bug atau usulan fitur.')}</p>
        <div className="contact-actions">
          <a className="button secondary" href={`${repositoryBase}/${frontendRepository}/issues`}>{t('Isu frontend')} <ArrowUpRight size={15} aria-hidden="true" /></a>
          <a className="button secondary" href={`${repositoryBase}/${backendRepository}/issues`}>{t('Isu backend')} <ArrowUpRight size={15} aria-hidden="true" /></a>
        </div>
      </div>
    </section>
  )
}
