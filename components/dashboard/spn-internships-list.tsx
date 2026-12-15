import Link from 'next/link'
import Form from 'next/form'
import { ArrowLeft, ArrowRight, Eye, Inbox, Search, SlidersHorizontal } from 'lucide-react'
import { PAGE_SIZE, statusLabel, type ListParams } from '@/lib/crm/submissions'
import { INTERNSHIPS_PATH, INTERNSHIP_STATUSES, internshipListHref, type InternshipListRow } from '@/lib/crm/spn-internship-view'
import { RecordStatus } from '@/components/dashboard/record-status'

type Props = {
  params: Pick<ListParams, 'page' | 'q' | 'status' | 'direction'>
  rows: InternshipListRow[]
  count: number
  error?: string
}

export function SpnInternshipsList({ params, rows, count, error }: Props) {
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE))
  const filtering = Boolean(params.q || params.status)
  const statuses: string[] = [...INTERNSHIP_STATUSES]
  if (params.status && !statuses.includes(params.status)) statuses.push(params.status)
  const detailQuery = internshipListHref(params).split('?')[1] ?? ''
  return <div className="crm-page space-y-6">
    <div>
      <p className="crm-eyebrow mb-3">Devanhaar · SPN</p>
      <h1 className="crm-page-title">SPN Internships</h1>
      <p className="crm-subtitle mt-2">Applications submitted through the SPN Internships page on the website.</p>
    </div>
    <Form prefetch={false} key={`${params.q}:${params.status}:${params.direction}`} action={INTERNSHIPS_PATH} className="crm-filter">
      <label htmlFor="spn-search" className="sm:min-w-[230px]"><span>Search name or email</span><span className="relative"><Search aria-hidden="true" className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><input id="spn-search" type="search" name="q" defaultValue={params.q} placeholder="Find an applicant…" maxLength={100} className="w-full !pl-9" /></span></label>
      <label htmlFor="spn-status"><span>Status</span><select id="spn-status" name="status" defaultValue={params.status}><option value="">All statuses</option>{statuses.map(status => <option key={status} value={status}>{statusLabel(status)}</option>)}</select></label>
      <div className="crm-order-field"><label htmlFor="spn-order">Order</label><select id="spn-order" name="order" defaultValue={params.direction}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></div>
      <button className="crm-action crm-action-primary"><SlidersHorizontal />Apply filters</button>
      <Link prefetch={false} href={INTERNSHIPS_PATH} className="px-2 py-3 text-xs text-muted-foreground underline underline-offset-4">Clear filters</Link>
    </Form>
    {error ? <div role="alert" className="crm-panel p-6"><h2 className="font-medium">We couldn’t load these applications</h2><p className="crm-subtitle mt-2">{error}</p><Link prefetch={false} href={internshipListHref(params)} className="crm-action mt-4">Try again<ArrowRight /></Link></div> : <section className="crm-panel overflow-hidden" aria-label="Internship applications">
      <div className="crm-table-wrap"><table className="crm-table"><caption className="sr-only">Internship applications, up to {PAGE_SIZE} per page</caption><thead><tr>{['Applicant', 'Email', 'Studies', 'Status', 'Received', 'Actions'].map(label => <th key={label} scope="col">{label}</th>)}</tr></thead><tbody>{rows.map(row => <tr key={row.id}>
        <td><div className="flex items-center gap-3"><span aria-hidden="true" className="crm-avatar">{row.name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase()}</span><span className="font-medium">{row.name}</span></div></td>
        <td className="break-all text-muted-foreground">{row.email || '—'}</td>
        <td className="text-muted-foreground">{row.education || '—'}</td>
        <td><RecordStatus status={row.status} /></td>
        <td className="whitespace-nowrap text-muted-foreground">{row.date ? new Date(row.date).toLocaleDateString('en-GB', { timeZone: 'Europe/London' }) : '—'}</td>
        <td><Link prefetch={false} className="inline-flex h-9 items-center gap-2 whitespace-nowrap rounded-lg border px-3 text-xs font-medium hover:bg-muted focus-visible:outline focus-visible:outline-2" href={`${INTERNSHIPS_PATH}/${encodeURIComponent(row.id)}${detailQuery ? '?' + detailQuery : ''}`}><Eye aria-hidden="true" className="h-4 w-4" />View<span className="sr-only"> application from {row.name}</span></Link></td>
      </tr>)}{!rows.length && <tr><td colSpan={6}><div className="crm-empty"><Inbox aria-hidden="true" className="mx-auto mb-3 h-7 w-7 opacity-50" />{filtering || params.page > 1 ? <><p className="font-medium text-foreground">No matching applications on this page.</p><p className="mt-2 text-xs">Try clearing your filters{params.page > 1 ? ' or returning to the first page' : ''}.</p></> : <><p className="font-medium text-foreground">No applications yet.</p><p className="mt-2 text-xs">New applications from the SPN Internships page will appear here.</p></>}</div></td></tr>}</tbody></table></div>
      <nav aria-label="Application pagination" className="crm-pagination"><p>Page {params.page} of {totalPages} · {count} {filtering ? 'matching ' : ''}{count === 1 ? 'application' : 'applications'} · {rows.length} shown</p><div className="flex items-center gap-2">{params.page > 1 && <Link prefetch={false} className="crm-action" href={internshipListHref(params, { page: params.page - 1 })}><ArrowLeft />Previous</Link>}{params.page < totalPages && <Link prefetch={false} className="crm-action" href={internshipListHref(params, { page: params.page + 1 })}>Next<ArrowRight /></Link>}{params.page > totalPages && <Link prefetch={false} className="crm-action crm-action-primary" href={internshipListHref(params, { page: 1 })}>First page<ArrowRight /></Link>}</div></nav>
    </section>}
    <p className="text-xs text-muted-foreground">Up to {PAGE_SIZE} applications per page. Open an application to read everything the applicant submitted.</p>
  </div>
}
