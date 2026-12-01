/**
 * Reader polls — an informal Support/Oppose on a handful of open Town Board
 * policy questions, chosen by hand.
 *
 * Scope rules (deliberate, keep them when adding polls):
 *   - Policy questions only: local laws, the budget, code changes, rezonings.
 *     Never an individual resident's own application (a garage, a permit).
 *   - Every poll points people to the official record ("Make it count"): the
 *     next hearing and the board's inboxes. The poll itself is not a comment.
 *   - Results show only after you vote, and only once MIN_VOTES_TO_SHOW people
 *     have voted, so a handful of votes can't define the picture.
 */

export interface PollLink { label: string; href: string }

export interface ReaderPoll {
  key: string
  muni: string
  /** Board the question is before (for placement on its page). */
  body: string
  question: string
  /** One or two sentences of neutral context. */
  context: string
  /** Last day votes are accepted (YYYY-MM-DD, end of day ET). */
  closesOn: string
  /** Official channels: hearing agenda, emailing the board. */
  makeItCount: PollLink[]
}

export const MIN_VOTES_TO_SHOW = 25

/** Every sitting Town Board member's official Town address (from the Town's roster). */
const TOWN_BOARD_EMAILS = [
  'supervisor@northcastleny.gov',
  'bdigiacinto@northcastleny.gov',
  'shussain@northcastleny.gov',
  'jberra@northcastleny.gov',
  'svataj@northcastleny.gov',
]
function emailBoard(subject: string): string {
  return `mailto:${TOWN_BOARD_EMAILS.join(',')}?subject=${encodeURIComponent(subject)}`
}
const DEC9_AGENDA = 'https://northcastleny.portal.civicclerk.com/event/2096/files'

export const READER_POLLS: ReaderPoll[] = [
  {
    key: 'nc-2027-tax-cap-override',
    muni: 'nc',
    body: 'town_board',
    question: 'Should the Town Board pass the local law letting the 2027 tax levy exceed the state cap?',
    context:
      'The proposed 2027 levy is $28.3M, about $1.7M over the cap — roughly $206 more a year in town tax on a ' +
      '$1.2M home. On Nov 18 the Board voted 4–1 to postpone the override hearing; the budget hearing continues Dec 9.',
    closesOn: '2026-12-20',
    makeItCount: [
      { label: 'Speak at the Dec 9 hearing', href: DEC9_AGENDA },
      { label: 'Email the Town Board', href: emailBoard('2027 budget and the tax cap override') },
    ],
  },
  {
    key: 'nc-rooster-ban',
    muni: 'nc',
    body: 'town_board',
    question: 'Should the Town Board adopt the proposed ban on keeping roosters?',
    context:
      'A proposed change to the Town Code would prohibit roosters. The Board set the public hearing 3–2 for ' +
      'Wed, Dec 9, 7:30 p.m. at Town Hall.',
    closesOn: '2026-12-31',
    makeItCount: [
      { label: 'Speak at the Dec 9 hearing', href: DEC9_AGENDA },
      { label: 'Email the Town Board', href: emailBoard('Proposed rooster ban') },
    ],
  },
]

export function getPoll(key: string): ReaderPoll | null {
  return READER_POLLS.find((p) => p.key === key) ?? null
}

export function pollsFor(muni: string, body?: string): ReaderPoll[] {
  return READER_POLLS.filter((p) => p.muni === muni && (!body || p.body === body))
}

/** Open through the end of closesOn, New York time. */
export function isOpenPoll(p: ReaderPoll, now = new Date()): boolean {
  // 23:59:59 ET ≈ 04:59:59Z next day (EST); a few hours' slack either way is fine.
  return now.getTime() <= new Date(`${p.closesOn}T23:59:59-05:00`).getTime()
}
