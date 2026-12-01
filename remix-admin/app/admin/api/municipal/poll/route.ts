/**
 * Reader polls (see lib/municipal/polls.ts).
 *
 *   GET  /admin/api/municipal/poll?keys=a,b
 *     → { polls: { [key]: { open, myVote, total?, support?, oppose? } } }
 *     Counts are returned only once this device has voted (or the poll has
 *     closed): results appear after you vote.
 *
 *   POST /admin/api/municipal/poll  { key, vote: 'support' | 'oppose' }
 *   DELETE /admin/api/municipal/poll { key }  — withdraw this device's vote
 *     → same shape for that one poll.
 *
 * One vote per device: a random id in an httpOnly cookie, stored only as a
 * hash. Changing your vote updates the row. As a brake on stuffing, one IP
 * address can vote from at most MAX_DEVICES_PER_IP devices per poll (so a
 * household or the library still works); the IP is stored only as a salted
 * hash, never in the clear.
 */
import { NextResponse } from 'next/server'
import { cookies, headers } from 'next/headers'
import { createHash, randomUUID } from 'node:crypto'
import { isOpen as isOncFlavor } from '@/lib/flavor'
import { getPoll, isOpenPoll } from '@/lib/municipal/polls'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const COOKIE = 'onc_vid'
const MAX_DEVICES_PER_IP = 10

type Vote = 'support' | 'oppose'
interface PollState { open: boolean; myVote: Vote | null; total?: number; support?: number; oppose?: number }

const sha256 = (s: string) => createHash('sha256').update(s).digest('hex')
const ipHash = (ip: string) => sha256(`${process.env.POLL_HASH_SALT || 'onc-reader-poll'}|${ip}`)

let tableReady: Promise<void> | null = null
async function db() {
  const { sql } = await import('@/lib/municipal/db')
  if (!tableReady) {
    tableReady = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS reader_poll_vote (
        poll_key text NOT NULL, voter_hash text NOT NULL, ip_hash text NOT NULL,
        vote text NOT NULL CHECK (vote IN ('support','oppose')),
        created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (poll_key, voter_hash))`
      await sql`CREATE INDEX IF NOT EXISTS reader_poll_vote_ip_idx ON reader_poll_vote (poll_key, ip_hash)`
    })().catch((e) => { tableReady = null; throw e })
  }
  await tableReady
  return sql
}

async function stateFor(key: string, voterHash: string | null): Promise<PollState> {
  const poll = getPoll(key)!
  const open = isOpenPoll(poll)
  const sql = await db()
  let myVote: Vote | null = null
  if (voterHash) {
    const mine = (await sql`SELECT vote FROM reader_poll_vote WHERE poll_key = ${key} AND voter_hash = ${voterHash}`) as { vote: Vote }[]
    myVote = mine[0]?.vote ?? null
  }
  if (!myVote && open) return { open, myVote }
  const rows = (await sql`SELECT vote, count(*)::int AS n FROM reader_poll_vote WHERE poll_key = ${key} GROUP BY vote`) as { vote: Vote; n: number }[]
  const support = rows.find((r) => r.vote === 'support')?.n ?? 0
  const oppose = rows.find((r) => r.vote === 'oppose')?.n ?? 0
  return { open, myVote, total: support + oppose, support, oppose }
}

function unavailable(e: unknown) {
  console.error('reader poll error', e instanceof Error ? e.message : e)
  return NextResponse.json({ error: 'Voting is unavailable right now. Please try again later.' }, { status: 503 })
}

export async function GET(req: Request) {
  if (!isOncFlavor) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const keys = (new URL(req.url).searchParams.get('keys') || '').split(',').map((k) => k.trim()).filter((k) => getPoll(k))
  const vid = (await cookies()).get(COOKIE)?.value
  try {
    const polls: Record<string, PollState> = {}
    for (const k of keys) polls[k] = await stateFor(k, vid ? sha256(vid) : null)
    return NextResponse.json({ polls }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (e) {
    return unavailable(e)
  }
}

export async function POST(req: Request) {
  if (!isOncFlavor) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  let body: { key?: unknown; vote?: unknown }
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Bad request' }, { status: 400 }) }
  const key = typeof body.key === 'string' ? body.key : ''
  const vote = body.vote === 'support' || body.vote === 'oppose' ? body.vote : null
  const poll = getPoll(key)
  if (!poll || !vote) return NextResponse.json({ error: 'Bad request' }, { status: 400 })
  if (!isOpenPoll(poll)) return NextResponse.json({ error: 'This poll has closed.' }, { status: 409 })

  const jar = await cookies()
  let vid = jar.get(COOKIE)?.value
  const isNewDevice = !vid
  if (!vid) vid = randomUUID()
  const voterHash = sha256(vid)
  const ip = ((await headers()).get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown'
  const ipH = ipHash(ip)

  try {
    const sql = await db()
    const existing = (await sql`SELECT 1 FROM reader_poll_vote WHERE poll_key = ${key} AND voter_hash = ${voterHash}`) as unknown[]
    if (existing.length === 0) {
      const fromIp = (await sql`SELECT count(*)::int AS n FROM reader_poll_vote WHERE poll_key = ${key} AND ip_hash = ${ipH}`) as { n: number }[]
      if ((fromIp[0]?.n ?? 0) >= MAX_DEVICES_PER_IP) {
        return NextResponse.json({ error: 'Too many votes from this connection.' }, { status: 429 })
      }
    }
    await sql`INSERT INTO reader_poll_vote (poll_key, voter_hash, ip_hash, vote)
              VALUES (${key}, ${voterHash}, ${ipH}, ${vote})
              ON CONFLICT (poll_key, voter_hash) DO UPDATE SET vote = EXCLUDED.vote, updated_at = now()`
    const res = NextResponse.json({ poll: await stateFor(key, voterHash) })
    if (isNewDevice) {
      res.cookies.set(COOKIE, vid, { httpOnly: true, sameSite: 'lax', secure: true, path: '/', maxAge: 60 * 60 * 24 * 400 })
    }
    return res
  } catch (e) {
    return unavailable(e)
  }
}

/** DELETE { key } — withdraw this device's vote on a poll. */
export async function DELETE(req: Request) {
  if (!isOncFlavor) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  let body: { key?: unknown }
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Bad request' }, { status: 400 }) }
  const key = typeof body.key === 'string' ? body.key : ''
  const poll = getPoll(key)
  if (!poll) return NextResponse.json({ error: 'Bad request' }, { status: 400 })
  if (!isOpenPoll(poll)) return NextResponse.json({ error: 'This poll has closed.' }, { status: 409 })
  const vid = (await cookies()).get(COOKIE)?.value
  if (!vid) return NextResponse.json({ poll: { open: true, myVote: null } })
  try {
    const sql = await db()
    const voterHash = sha256(vid)
    await sql`DELETE FROM reader_poll_vote WHERE poll_key = ${key} AND voter_hash = ${voterHash}`
    return NextResponse.json({ poll: await stateFor(key, voterHash) })
  } catch (e) {
    return unavailable(e)
  }
}
