import { usePreferences } from '../preferences'
import { details, resolve, sampleSchema, schemaType, type ApiOperation, type Schema } from './api'
import { Method, sseExample } from './guides'
import { CodeBlock, Localized } from './ui'

function Constraints({ schema }: { schema: Schema }) {
  const { t } = usePreferences()
  const constraints = [
    schema.minimum !== undefined && t('min. {value}', { value: schema.minimum }),
    schema.maximum !== undefined && t('maks. {value}', { value: schema.maximum }),
    schema.minLength !== undefined && t('min. {value} karakter', { value: schema.minLength }),
    schema.maxLength !== undefined && t('maks. {value} karakter', { value: schema.maxLength }),
    schema.default !== undefined && t('bawaan {value}', { value: JSON.stringify(schema.default) }),
    schema.enum && schema.enum.map((option) => JSON.stringify(option)).join(', '),
    schema.pattern && t('pola {value}', { value: schema.pattern }),
  ].filter(Boolean)
  return constraints.length > 0 && <small className="constraints">{constraints.join(' · ')}</small>
}

function SchemaFields({ schema: input, depth = 0 }: { schema: Schema; depth?: number }) {
  const { t } = usePreferences()
  const schema = resolve(input)
  if (depth >= 7) return <p><code>{schemaType(input)}</code></p>
  if (schema.items) return <SchemaFields schema={schema.items} depth={depth + 1} />
  const variants = schema.anyOf ?? schema.oneOf
  if (variants) {
    return <div className="schema-options">{variants.map((variant, index) => (
      <details key={index}><summary>{schemaType(variant)}</summary><SchemaFields schema={variant} depth={depth + 1} /></details>
    ))}</div>
  }
  if (!schema.properties) return <p><code>{schemaType(input)}</code> <Constraints schema={schema} /></p>
  return (
    <dl className="field-list">
      {Object.entries(schema.properties).map(([name, field]) => {
        const nested = resolve(field)
        const expandable = nested.properties || nested.items || (nested.anyOf ?? nested.oneOf)?.some((part) => resolve(part).properties || part.items)
        return (
          <div key={name}>
            <dt><code>{name}</code><span>{schemaType(field)}</span>{schema.required?.includes(name) && <small>{t('Wajib')}</small>}</dt>
            <dd>
              {field.description && <span>{t(field.description)}</span>}
              <Constraints schema={field} />
              {expandable && <details className="nested-schema"><summary>{t('Lihat struktur')}</summary><SchemaFields schema={field} depth={depth + 1} /></details>}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

const statusDescriptions: Record<string, string> = {
  '200': 'Permintaan berhasil.',
  '201': 'Resource berhasil dibuat.',
  '202': 'Permintaan diterima untuk diproses.',
  '204': 'Berhasil, tanpa isi respons.',
  '422': 'Validasi input gagal.',
}

export function EndpointContent({ endpoint }: { endpoint: ApiOperation }) {
  const { t } = usePreferences()
  const detail = details[endpoint.key]
  const auth = [...new Set(endpoint.security?.flatMap(Object.keys) ?? [])]
  const status = [...new Set([...Object.keys(endpoint.responses), ...Object.keys(detail?.errors ?? {})])].sort()
  const body = endpoint.requestBody?.content['application/json']?.schema

  return (
    <>
      <div className="endpoint-path"><Method value={endpoint.method} /><code>{endpoint.path}</code></div>
      {(detail?.description || endpoint.description) && <p className="docs-lede">{t(detail?.description ?? endpoint.description ?? '')}</p>}
      <h2>{t('Autentikasi')}</h2>
      <p>{auth.length ? <><code>{auth.join(' / ')}</code> · Header <code>Authorization: Bearer &lt;token&gt;</code></> : t('Endpoint ini tidak memerlukan header Bearer.')} <a href="#autentikasi">{t('Panduan autentikasi')} <span aria-hidden="true">↗</span></a></p>
      {!!endpoint.parameters?.length && <>
        <h2>{t('Parameter')}</h2>
        <dl className="field-list">
          {endpoint.parameters.map((parameter) => (
            <div key={`${parameter.in}:${parameter.name}`}>
              <dt><code>{parameter.name}</code><span>{parameter.in}{parameter.schema ? ` · ${schemaType(parameter.schema)}` : ''}</span>{parameter.required && <small>{t('Wajib')}</small>}</dt>
              <dd>{parameter.description && t(parameter.description)}{parameter.schema && <Constraints schema={parameter.schema} />}</dd>
            </div>
          ))}
        </dl>
      </>}
      {body && <>
        <h2>{t('Isi request')}</h2>
        <p><code>application/json</code>{endpoint.requestBody?.required && ` · ${t('Wajib')}`}</p>
        <SchemaFields schema={body} />
      </>}
      <h2>{t('Respons')}</h2>
      <div className="response-list">
        {status.map((code) => {
          const response = endpoint.responses[code]
          const schema = response?.content?.['application/json']?.schema
          const headers = Object.entries(response?.headers ?? {})
          const description = detail?.errors?.[code] ?? statusDescriptions[code] ?? response?.description
          return (
            <details key={code} open={code.startsWith('2')}>
              <summary><span className={`status status-${code[0]}`}>{code}</span>{t(description ?? '')}</summary>
              {schema && (Object.keys(schema).length > 0 ? <SchemaFields schema={schema} /> : <p><Localized message="Format respons {0}." parts={[<code>application/json</code>]} /></p>)}
              {response?.content?.['text/event-stream'] && <p><Localized message="{0} · Lihat {1} untuk event SSE." parts={[<code>text/event-stream</code>, <a href="#alur-chat">{t('Alur percakapan')}</a>]} /></p>}
              {headers.map(([name, header]) => <p key={name}><code>{name}</code>{header.description && ` · ${t(header.description)}`}</p>)}
              {!schema && !response?.content?.['text/event-stream'] && headers.length === 0 && <p>{code === '204' ? t('Tidak ada payload.') : t('Lihat keterangan status di atas.')}</p>}
            </details>
          )
        })}
      </div>
    </>
  )
}

export function EndpointExamples({ endpoint }: { endpoint: ApiOperation }) {
  const { t } = usePreferences()
  const detail = details[endpoint.key]
  const body = endpoint.requestBody?.content['application/json']?.schema
  const auth = endpoint.security?.some((entry) => Object.keys(entry).length > 0)
  const success = Object.entries(endpoint.responses).find(([code]) => code.startsWith('2'))
  const response = success?.[1].content
  const responseSchema = response?.['application/json']?.schema
  const responseExample = detail?.responseExample ?? response?.['application/json']?.example ??
    (responseSchema && Object.keys(responseSchema).length > 0 ? sampleSchema(responseSchema) : undefined)

  const request = [
    `${endpoint.method} ${endpoint.path}`,
    ...(auth ? ['Authorization: Bearer <token>'] : []),
    ...(body ? ['Content-Type: application/json', '', JSON.stringify(detail?.requestExample ?? sampleSchema(body), null, 2)] : []),
  ].join('\n')

  return (
    <aside className="docs-aside endpoint-examples" aria-label={t('Contoh endpoint')}>
      <CodeBlock title={t('Contoh request · HTTP')} code={request} />
      {response?.['text/event-stream'] ? (
        <CodeBlock title={t('Respons {code} · SSE', { code: success?.[0] ?? '' })} code={sseExample} />
      ) : responseExample !== undefined ? (
        <CodeBlock title={t('Respons {code} · JSON', { code: success?.[0] ?? '' })} code={JSON.stringify(responseExample, null, 2)} />
      ) : null}
    </aside>
  )
}
