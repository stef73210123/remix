# Reader polls: monthly upkeep

The "Weigh in" polls (`lib/municipal/polls.ts`) are informal Support/Oppose
questions on open Town Board and Planning Board matters. The monthly
OpenNorthCastle routine keeps them current, using these steps. A person can
follow the same steps.

## 1. Find candidates

Look at the previous month's meetings (agendas, minutes, transcripts) and the
agendas for the next 45 days. Agendas are at
`https://northcastleny.api.civicclerk.com/v1/Events?$filter=startDateTime+ge+<YYYY-MM-DD>&$orderby=startDateTime`,
and each event's `publishedFiles` can be fetched with
`/v1/Meetings/GetMeetingFileStream(fileId=<id>,plainText=false)`.

An item qualifies when **all** of these hold:

- **It is still undecided**, and the board is going to vote on it.
- **It matters town-wide.** That means a local law or code change, the budget or
  tax cap, a rezoning or new zoning district, a town capital project, or a
  community-scale development: a large commercial use, or multi-home housing.
- **It isn't one household's own application.** No houses, garages, pools,
  additions, lot-coverage variances, accessory apartments, horse or pet
  permits for one property, tree permits or field changes.
- **It isn't a house of worship's application, and it isn't a ZBA or ARB
  matter.** Those boards decide on fixed legal tests, not on public opinion.
- **No conflict of interest.** Nothing in which OpenNorthCastle's publisher is
  the applicant or represents the applicant. 12 Maple Avenue is one example.

At most eight polls should be open at once. When there are more candidates
than that, keep the ones with the soonest vote or hearing.

## 2. Write the poll

Add an entry to `READER_POLLS`. Copy an existing one for the shape.

**Key.** `nc-<short-slug>`, lowercase with dashes. Once a poll is live, never
rename or reuse its key, because the votes are stored under it.

**Question.** One neutral yes/no question that names the board and what it
would do. Keep it to 140 characters or fewer, ending in "?". For example:
"Should the Town Board adopt …?" or "Should the Planning Board approve …?"

**Context.**

- Up to 450 characters, in 2 or 3 plain sentences: what is proposed, where it
  stands and what happens next.
- Use only facts from the agenda, minutes or transcript.
- Write in a neutral voice. Leave out adjectives and anyone's motive.
- Name dates in a way that stays true after they pass: "On Nov 18 the Board
  set the hearing for Dec 9", not "the hearing is next week".

**closesOn.**

- If the decision is scheduled, use the day the board is due to decide.
- Otherwise use a date 6 months out. Move it later on a future run if the
  matter is still open then.

**makeItCount.** Official channels only:

- The hearing agenda, with `until` set to the hearing date so the link hides
  itself afterwards.
- Zoom, if the meeting offers it.
- Always an email link with no `until`: `emailBoard()` for the Town Board, or
  `emailPlanning()` for the Planning Board.

**sources.** Links to the agenda, minutes or recap that back up the context.

**addedOn.** Today's date.

## 3. Update the existing polls

- **The board decided.** Set `closesOn` to the decision date (or leave it if
  it's earlier) and set `outcome`, e.g. "Adopted 3–2 on Dec 9 (DiGiacinto,
  Berra no)" or "Approved with conditions on Jan 11". The closed poll keeps
  showing its result and outcome for 30 days, then drops off the site on its
  own.
- **The application was withdrawn or went dormant.** Set `closesOn` to today
  and `outcome` to "Withdrawn by the applicant (Jan 8)" or "No action since
  <date>; poll closed".
- **A new hearing date is set.** Update the context and add that hearing's
  link, with `until` set to the hearing date.
- **Never delete a poll entry.** The votes depend on its key.

## 4. Check and ship

```bash
cd remix-admin
npm run polls:check      # must print no ERROR lines
npx tsc --noEmit
```

`polls.ts` must stay free of imports, because the checker loads it directly.

**Pull request.** Commit on a new branch `claude/onc-polls-<YYYY-MM>` and open
a draft PR on `stef73210123/remix`. For each poll, the description lists:

- the question
- whether it was added, updated, closed or left as is, and why
- a source link

Also list any candidates you skipped, with the reason.

**Merge only after Stefan says so.** The routine's review doc links the PR.
When Stefan replies "send" to the newsletter, that approves the polls as well:

1. Mark the PR ready.
2. Wait for the `Vercel – opennorthcastle` status to pass.
3. Squash-merge.
4. Check that https://www.opennorthcastle.com/admin/municipal?muni=nc shows the
   polls under "Weigh in".

If nothing changed this month, don't open a PR. Say so in the review doc.
