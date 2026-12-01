import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isOpen } from '@/lib/flavor'
import { getIssue, listIssues } from '@/lib/municipal/newsletters'
import { NewsletterIssueView } from '@/app/admin/municipal/newsletter/NewsletterViews'

export function generateStaticParams() {
  return listIssues().map((i) => ({ slug: i.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const issue = getIssue(slug)
  if (!issue) return {}
  return {
    title: `${issue.title} · OpenNorthCastle`,
    description: issue.preview,
    openGraph: { title: issue.subject, description: issue.preview, type: 'article' },
  }
}

/** One archived monthly recap, as sent (OpenNorthCastle only). */
export default async function RecapIssuePage({ params }: { params: Promise<{ slug: string }> }) {
  if (!isOpen) notFound()
  const { slug } = await params
  const issue = getIssue(slug)
  if (!issue) notFound()
  return <NewsletterIssueView issue={issue} />
}
