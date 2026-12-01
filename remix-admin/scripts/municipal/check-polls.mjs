#!/usr/bin/env node
/**
 * Checks lib/municipal/polls.ts against the rules in docs/reader-polls.md.
 *
 *   npm run polls:check
 *
 * Exits 1 on an error (the poll would render wrong or break a rule); prints
 * warnings for things a person should look at (a closed poll with no outcome).
 */
const { READER_POLLS, isOpenPoll, isVisiblePoll } = await import('../../lib/municipal/polls.ts')

const BODIES = new Set(['town_board', 'planning'])
const DAY = /^\d{4}-\d{2}-\d{2}$/
const errors = []
const warnings = []
const err = (k, m) => errors.push(`${k}: ${m}`)
const warn = (k, m) => warnings.push(`${k}: ${m}`)
const validDay = (d) => DAY.test(d) && !Number.isNaN(new Date(`${d}T12:00:00Z`).getTime())

const seen = new Set()
for (const p of READER_POLLS) {
  const k = p.key || '(no key)'
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.key || '')) err(k, 'key must be lowercase-with-dashes')
  if (!p.key?.startsWith(`${p.muni}-`)) err(k, `key must start with "${p.muni}-"`)
  if (seen.has(p.key)) err(k, 'duplicate key')
  seen.add(p.key)
  if (!BODIES.has(p.body)) err(k, `body must be one of ${[...BODIES].join(', ')}`)

  if (!p.question?.endsWith('?')) err(k, 'question must end with "?"')
  if ((p.question || '').length > 140) err(k, `question is ${p.question.length} chars (max 140)`)
  if (!p.context || p.context.length > 450) err(k, `context must be 1–450 chars (is ${p.context?.length ?? 0})`)
  if (/\b(you should|we think|obviously|outrageous|disaster)\b/i.test(`${p.question} ${p.context}`)) {
    err(k, 'wording reads as an opinion; keep question and context neutral')
  }

  for (const f of ['addedOn', 'closesOn']) if (!validDay(p[f] || '')) err(k, `${f} must be YYYY-MM-DD`)
  if (p.addedOn > p.closesOn) err(k, 'closesOn is before addedOn')

  const links = p.makeItCount || []
  if (!links.some((l) => !l.until)) err(k, 'needs at least one "Make it count" link with no `until` (e.g. emailing the board)')
  for (const l of links) {
    if (!l.label) err(k, 'link without a label')
    if (l.until && !validDay(l.until)) err(k, `link "${l.label}": until must be YYYY-MM-DD`)
    if (l.href.startsWith('mailto:')) {
      const to = decodeURIComponent(l.href.slice(7).split('?')[0]).split(',')
      for (const a of to) if (!/@northcastleny\.gov$/i.test(a.trim())) err(k, `"${a}" is not an official @northcastleny.gov address`)
    } else if (!l.href.startsWith('https://')) {
      err(k, `link "${l.label}" must be https:// or mailto:`)
    }
  }

  if (!p.sources?.length) err(k, 'needs at least one source')
  for (const s of p.sources || []) if (!s.startsWith('https://')) err(k, `source must be an https link: ${s}`)

  if (!isOpenPoll(p) && !p.outcome && isVisiblePoll(p)) warn(k, 'closed with no outcome recorded')
}

const open = READER_POLLS.filter((p) => isOpenPoll(p)).length
console.log(`${READER_POLLS.length} polls (${open} open, ${READER_POLLS.filter((p) => isVisiblePoll(p)).length} on the site)`)
for (const w of warnings) console.log(`warning  ${w}`)
for (const e of errors) console.log(`ERROR    ${e}`)
process.exit(errors.length ? 1 : 0)
