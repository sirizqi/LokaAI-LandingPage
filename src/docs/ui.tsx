import { usePreferences } from '../preferences'
import { Fragment, useState, type ReactNode } from 'react'
import { Check, Copy } from 'lucide-react'

export function CodeBlock({ title, code }: { title: string; code: string }) {
  const { t } = usePreferences()
  const [feedback, setFeedback] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setFeedback('Disalin')
    } catch {
      setFeedback('Salin manual')
    }
  }
  return (
    <div className="code-block">
      <div className="code-header">
        <span>{title}</span>
        <button type="button" onClick={() => void copy()} aria-label={t('Salin {title}', { title })}>
          {feedback === 'Disalin' ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
          <span aria-live="polite">{t(feedback || 'Salin')}</span>
        </button>
      </div>
      <pre tabIndex={0} aria-label={title}><code>{code}</code></pre>
    </div>
  )
}

export function Callout({ children }: { children: ReactNode }) {
  return <aside className="callout">{children}</aside>
}

export function Localized({ message, parts }: { message: string; parts: ReactNode[] }) {
  const { t } = usePreferences()
  return t(message).split(/(\{\d+\})/g).map((segment, index) =>
    index % 2 === 1 ? <Fragment key={index}>{parts[Number(segment.slice(1, -1))]}</Fragment> : segment)
}
