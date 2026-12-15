import { requireSpnStaff } from '@/lib/staff-programme-server'
import { listParams, type QueryParams } from '@/lib/crm/submissions'
import { listInternshipApplications } from '@/lib/crm/spn-internships'
import { SpnInternshipsList } from '@/components/dashboard/spn-internships-list'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'SPN Internships | Dashboard' }

export default async function SpnInternshipsPage({ searchParams }: { searchParams: Promise<QueryParams> }) {
  await requireSpnStaff()
  const params = listParams(await searchParams, 'spn_submissions')
  try {
    const result = await listInternshipApplications(params)
    return <SpnInternshipsList params={params} {...result} />
  } catch {
    return <SpnInternshipsList params={params} rows={[]} count={0} error="Please try again or contact your administrator." />
  }
}
