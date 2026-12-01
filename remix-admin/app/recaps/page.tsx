import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isOpen } from '@/lib/flavor'
import { NewsletterIndex } from '@/app/admin/municipal/newsletter/NewsletterViews'

export const metadata: Metadata = {
  title: 'Monthly recaps · OpenNorthCastle',
  description: "Every month's OpenNorthCastle email: what North Castle's town boards did, what's coming up, and when you can speak.",
}

/** Public archive of the monthly recap emails (OpenNorthCastle only). */
export default function RecapsPage() {
  if (!isOpen) notFound()
  return <NewsletterIndex />
}
