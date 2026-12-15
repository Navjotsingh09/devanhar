import Link from 'next/link'
import { ArrowLeft, CalendarDays, FileText, Mail, Phone } from 'lucide-react'
import {
  INTERNSHIP_FIELD_LABELS,
  fieldLabel,
  formatFieldValue,
  hasValue,
  safeExternalHref,
  safeMailHref,
  type InternshipApplication,
} from '@/lib/crm/spn-internship-view'
import { RecordStatus } from '@/components/dashboard/record-status'

const dateTime = (value: string) => value ? new Date(value).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/London' }) : '—'

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="crm-panel overflow-hidden" aria-label={title}>
    <div className="border-b p-6"><h2 className="text-base font-medium">{title}</h2></div>
    <dl className="crm-detail-fields">{children}</dl>
  </section>
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><dt className="!normal-case">{label}</dt><dd>{children}</dd></div>
}

export function SpnInternshipDetail({ application, backHref }: { application: InternshipApplication; backHref: string }) {
  const form = application.fields
  const mailHref = safeMailHref(application.email)
  const profileLink = typeof form.profile_link === 'string' ? safeExternalHref(form.profile_link) : null
  const areas = Array.isArray(form.areas_of_interest) ? form.areas_of_interest.map(formatFieldValue).filter(Boolean) : []
  const additional = Object.entries(form).filter(([key, value]) => !(key in INTERNSHIP_FIELD_LABELS) && hasValue(value))
  const show = (key: string) => hasValue(form[key]) ? formatFieldValue(form[key]) : '—'
  return <div className="crm-page space-y-6">
    <Link prefetch={false} href={backHref} className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"><ArrowLeft className="h-3.5 w-3.5" />Back to applications</Link>
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="crm-eyebrow mb-3">SPN Internships</p><h1 className="crm-page-title">{application.name}</h1><p className="crm-subtitle mt-2">Internship application. Read-only view of everything the applicant submitted.</p></div>
      <RecordStatus status={application.status} />
    </div>
    <section className="crm-panel grid gap-6 p-6 sm:grid-cols-3" aria-label="Contact details">
      <div><p className="mb-2 flex items-center gap-2 text-xs text-muted-foreground"><Mail className="h-3.5 w-3.5" />Email</p><p className="break-all text-sm">{application.email ? (mailHref ? <a className="underline underline-offset-4" href={mailHref}>{application.email}</a> : application.email) : '—'}</p></div>
      <div><p className="mb-2 flex items-center gap-2 text-xs text-muted-foreground"><Phone className="h-3.5 w-3.5" />Phone</p><p className="text-sm">{application.phone || '—'}</p></div>
      <div><p className="mb-2 flex items-center gap-2 text-xs text-muted-foreground"><CalendarDays className="h-3.5 w-3.5" />Received</p><p className="text-sm">{dateTime(application.createdAt)}</p></div>
    </section>
    <Panel title="Studies">
      <Row label={INTERNSHIP_FIELD_LABELS.current_status}>{show('current_status')}</Row>
      <Row label={INTERNSHIP_FIELD_LABELS.university}>{show('university')}</Row>
      <Row label={INTERNSHIP_FIELD_LABELS.course}>{show('course')}</Row>
      <Row label={INTERNSHIP_FIELD_LABELS.graduation_year}>{show('graduation_year')}</Row>
    </Panel>
    <Panel title="Interests and motivation">
      <Row label={INTERNSHIP_FIELD_LABELS.areas_of_interest}>{areas.length ? <ul className="flex flex-wrap gap-2">{areas.map(area => <li key={area} className="rounded-full border px-3 py-1 text-xs">{area}</li>)}</ul> : '—'}</Row>
      <Row label={INTERNSHIP_FIELD_LABELS.motivation}>{show('motivation')}</Row>
      <Row label={INTERNSHIP_FIELD_LABELS.profile_link}>{hasValue(form.profile_link) ? (profileLink ? <a className="underline underline-offset-4" href={profileLink} target="_blank" rel="noopener noreferrer">{formatFieldValue(form.profile_link)}<span className="sr-only"> (opens in a new tab)</span></a> : formatFieldValue(form.profile_link)) : '—'}</Row>
    </Panel>
    <Panel title="Submission details">
      <Row label={INTERNSHIP_FIELD_LABELS.data_processing_consent}>{show('data_processing_consent')}</Row>
      <Row label="Submitted from">{application.pageUrl || '—'}</Row>
      <Row label="Source">{application.source || '—'}</Row>
      <Row label="Application reference">{application.id}</Row>
    </Panel>
    {additional.length > 0 && <Panel title="Additional details">{additional.map(([key, value]) => <Row key={key} label={fieldLabel(key)}>{formatFieldValue(value)}</Row>)}</Panel>}
    {application.internalNotes && <section className="crm-panel p-6"><h2 className="mb-4 flex items-center gap-2 text-sm font-medium"><FileText className="h-4 w-4 text-muted-foreground" />Staff notes</h2><p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{application.internalNotes}</p></section>}
  </div>
}
