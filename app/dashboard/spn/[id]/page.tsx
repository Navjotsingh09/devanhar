import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { requireSpnStaff } from '@/lib/staff-programme-server'
import { listParams, type QueryParams } from '@/lib/crm/submissions'
import { getInternshipApplication } from '@/lib/crm/spn-internships'
import { internshipListHref } from '@/lib/crm/spn-internship-view'
import { SpnInternshipDetail } from '@/components/dashboard/spn-internship-detail'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'Internship application | Dashboard' }

export default async function SpnInternshipPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<QueryParams> }) {
  await requireSpnStaff()
  const { id } = await params
  const backHref = internshipListHref(listParams(await searchParams, 'spn_submissions'))
  let application
  try {
    application = await getInternshipApplication(id)
  } catch {
    return <div role="alert" className="crm-page crm-panel p-8"><h1 className="crm-page-title">Unable to load this application</h1><p className="crm-subtitle mt-3">Please retry or contact your administrator.</p><Link prefetch={false} href={backHref} className="crm-action mt-5"><ArrowLeft />Return to applications</Link></div>
  }
  if (!application) notFound()
  return <SpnInternshipDetail application={application} backHref={backHref} />
}
