import { Fragment, type ReactNode } from 'react'

/**
 * Renders the small markdown subset used by archived newsletter issues
 * (see lib/municipal/newsletters.ts). Builds React elements directly — no
 * HTML strings, no dangerouslySetInnerHTML — and only links to http(s) URLs
 * or site-relative paths.
 */

function safeHref(url: string): string | null {
  if (url.startsWith('/') && !url.startsWith('//')) return url
  try {
    const u = new URL(url)
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.toString() : null
  } catch {
    return null
  }
}

const INLINE = /(\*\*[^*]+\*\*|_[^_]+_|\[[^\]]+\]\([^)\s]+\))/g

export function Inline({ text }: { text: string }): ReactNode {
  const parts = text.split(INLINE).filter((p) => p !== '')
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith('**') && p.endsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>
        if (p.startsWith('_') && p.endsWith('_') && p.length > 2) return <em key={i}>{p.slice(1, -1)}</em>
        const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(p)
        if (link) {
          const href = safeHref(link[2])
          if (!href) return <Fragment key={i}>{link[1]}</Fragment>
          const external = !href.startsWith('/')
          return (
            <a
              key={i}
              href={href}
              className="nl-link"
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              {link[1]}
            </a>
          )
        }
        return <Fragment key={i}>{p}</Fragment>
      })}
    </>
  )
}

/** A paragraph whose single newlines become line breaks. */
function Para({ text }: { text: string }) {
  const lines = text.split('\n')
  return (
    <p className="nl-p">
      {lines.map((l, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          <Inline text={l} />
        </Fragment>
      ))}
    </p>
  )
}

export default function NewsletterBody({ markdown }: { markdown: string }) {
  const blocks = markdown.trim().split(/\n\s*\n/)
  return (
    <div className="nl-body">
      {blocks.map((raw, i) => {
        const b = raw.trim()
        if (b.startsWith('## ')) return <h2 key={i} className="nl-kicker">{b.slice(3)}</h2>
        if (b.startsWith('### ')) return <h3 key={i} className="nl-h3">{b.slice(4)}</h3>
        const img = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/.exec(b)
        if (img) {
          const src = safeHref(img[2])
          if (!src) return null
          return (
            <figure key={i} className="nl-figure">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={img[1]} loading="lazy" />
              {img[3] && <figcaption>{img[3]}</figcaption>}
            </figure>
          )
        }
        const lines = b.split('\n')
        if (lines.every((l) => l.startsWith('- '))) {
          return (
            <ul key={i} className="nl-list">
              {lines.map((l, j) => <li key={j}><Inline text={l.slice(2)} /></li>)}
            </ul>
          )
        }
        return <Para key={i} text={b} />
      })}
    </div>
  )
}
