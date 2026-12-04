import type { NextConfig } from 'next'
import path from 'path'

/**
 * The admin app's routes live physically under /admin (app/admin/*), so it is
 * reached at remixcre.com/admin via a rewrite on the marketing site.
 *
 * We intentionally do NOT use `basePath`: Next.js + Vercel handle basePath
 * inconsistently for server redirects (Vercel strips it, local prepends it),
 * which breaks the login redirect. Physical /admin routes + a cross-origin
 * assetPrefix avoid basePath entirely.
 *
 * assetPrefix makes static assets load directly from this app's own domain,
 * so they resolve correctly even when the HTML is proxied through
 * remixcre.com/admin.
 *
 * turbopack.root pins the workspace root to this directory. Without it,
 * Next.js walks up until it finds a lockfile and picks up the parent
 * ~/Projects/remix/ marketing app, which pulls in an unrelated
 * middleware.ts that references files not in this app.
 */
const isOpenFlavor = process.env.NEXT_PUBLIC_APP_FLAVOR === 'opennorthcastle'

/**
 * Short public links for the OpenNorthCastle site (used by the email recaps), e.g.
 *   /case/planning/6-sterling-road-south   → that case's profile on the board page
 *   /property/636-north-broadway           → the property page
 *   /meeting/town-board/2026-11-18         → that meeting on the board page
 *   /board/zba, /budget                    → board page, finance page
 * Temporary redirects (not rewrites) so the pages read their normal query
 * params unchanged. Next passes the incoming query string (utm_* tags) through.
 * Board slugs accept the friendly `town-board` / `townboard` for `town_board`.
 */
const BOARD_ALIASES: Record<string, string> = { 'town-board': 'town_board', townboard: 'town_board' }
async function openRedirects() {
  const out: { source: string; destination: string; permanent: boolean }[] = []
  for (const [alias, key] of Object.entries(BOARD_ALIASES)) {
    out.push(
      { source: `/case/${alias}/:id`, destination: `/admin/municipal/board?muni=nc&body=${key}&case=:id`, permanent: false },
      { source: `/meeting/${alias}/:date`, destination: `/admin/municipal/board?muni=nc&body=${key}&date=:date`, permanent: false },
      { source: `/board/${alias}`, destination: `/admin/municipal/board?muni=nc&body=${key}`, permanent: false },
    )
  }
  out.push(
    { source: '/case/:body/:id', destination: '/admin/municipal/board?muni=nc&body=:body&case=:id', permanent: false },
    { source: '/meeting/:body/:date', destination: '/admin/municipal/board?muni=nc&body=:body&date=:date', permanent: false },
    { source: '/board/:body', destination: '/admin/municipal/board?muni=nc&body=:body', permanent: false },
    { source: '/property/:id', destination: '/admin/municipal/property?muni=nc&id=:id', permanent: false },
    { source: '/budget', destination: '/admin/municipal/finance?muni=nc', permanent: false },
  )
  return out
}

const nextConfig: NextConfig = {
  ...(isOpenFlavor ? { redirects: openRedirects } : {}),
  // The dark Remix app is proxied under remixcre.com/admin, so its assets load
  // cross-origin from this app's own Vercel domain. The public OpenNorthCastle
  // deployment is served at its own domain root, so it needs no asset prefix.
  assetPrefix: process.env.NEXT_PUBLIC_APP_FLAVOR === 'opennorthcastle' ? undefined : 'https://remix-admin-omega.vercel.app',
  // Pin the project root to THIS directory. On Vercel, outputFileTracingRoot is
  // otherwise auto-inferred as the monorepo root (/vercel/path0), which makes
  // Next.js discover the repo-root middleware.ts (it imports files that don't
  // exist in this app) and trace files outside this app. Setting it equal to
  // turbopack.root keeps middleware discovery, PostCSS resolution, and file
  // tracing all scoped to remix-admin — and silences the "both roots must match"
  // warning. outputFileTracingIncludes globs below are relative to this root.
  outputFileTracingRoot: path.resolve(__dirname),
  turbopack: {
    root: path.resolve(__dirname),
  },
  // The municipal transcript routes read committed text/JSON from lib/.../data
  // at runtime; include those files in the serverless function bundles so they
  // exist on Vercel (Next can't trace fs reads built from dynamic paths).
  outputFileTracingIncludes: {
    '/admin/api/municipal/transcript': [
      './lib/municipal/data/nc-planning/transcripts/**',
      './lib/municipal/data/nc-townboard/transcripts/**',
    ],
    '/admin/api/municipal/transcript-analysis': [
      './lib/municipal/data/nc-planning/analysis.json',
      './lib/municipal/data/nc-townboard/analysis.json',
    ],
    '/admin/api/municipal/member-dossier': [
      './lib/municipal/data/nc-planning/dossiers.json',
      './lib/municipal/data/nc-townboard/dossiers.json',
    ],
    // Federates every board's analysis.json, so include them all.
    '/admin/api/municipal/property': [
      './lib/municipal/data/nc-planning/analysis.json',
      './lib/municipal/data/nc-townboard/analysis.json',
    ],
    '/admin/api/municipal/recreation': [
      './lib/municipal/data/nc-recreation.json',
    ],
    '/admin/api/municipal/service-requests': [
      './lib/municipal/data/nc-service-requests.json',
    ],
  },
}

// build: rebuild trigger after disabling "include files outside root directory"
export default nextConfig
