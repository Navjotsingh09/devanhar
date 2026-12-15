import type { ListParams } from './submissions'

export const INTERNSHIPS_PATH = '/dashboard/spn'

/** Statuses used by the SPN submissions workflow (see supabase-spn-submissions.sql). */
export const INTERNSHIP_STATUSES = ['pending', 'in_review', 'approved', 'declined', 'archived'] as const

export type InternshipListRow = {
  id: string
  name: string
  email: string
  status: string
  date: string
  education: string
}

export type InternshipApplication = {
  id: string
  name: string
  email: string
  phone: string
  status: string
  createdAt: string
  internalNotes: string
  source: string
  pageUrl: string
  fields: Record<string, unknown>
}

type ListQuery = Pick<ListParams, 'page' | 'q' | 'status' | 'direction'>

/** Clean list URLs, keeping only the filters that differ from the defaults. */
export function internshipListHref(params: ListQuery, changes: Partial<ListQuery> = {}) {
  const next = { ...params, ...changes }
  const query = new URLSearchParams()
  if (next.page > 1) query.set('page', String(next.page))
  if (next.q) query.set('q', next.q)
  if (next.status) query.set('status', next.status)
  if (next.direction === 'oldest') query.set('order', 'oldest')
  const text = query.toString()
  return text ? `${INTERNSHIPS_PATH}?${text}` : INTERNSHIPS_PATH
}

/** Form fields collected by the SPN Internships page, in the order staff read them. */
export const INTERNSHIP_FIELD_LABELS: Record<string, string> = {
  current_status: 'Student or recent graduate',
  university: 'University or institution',
  course: 'Course or field of study',
  graduation_year: 'Graduation year',
  areas_of_interest: 'Areas of interest',
  motivation: 'Why they would like to join',
  profile_link: 'LinkedIn profile or online CV',
  data_processing_consent: 'Agreed to data storage',
}

export function hasValue(value: unknown) {
  if (value === null || value === undefined) return false
  if (Array.isArray(value)) return value.length > 0
  return String(value).trim() !== ''
}

export function formatFieldValue(value: unknown): string {
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (Array.isArray(value)) return value.map(formatFieldValue).join(', ')
  if (value && typeof value === 'object') return JSON.stringify(value)
  return String(value ?? '')
}

export function fieldLabel(key: string) {
  return INTERNSHIP_FIELD_LABELS[key] ?? key.replace(/_/g, ' ').replace(/^\w/, letter => letter.toUpperCase())
}

/** Applicant-supplied text only becomes a link when it is a plain http(s) URL. */
export function safeExternalHref(value: string) {
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null
  } catch {
    return null
  }
}

/** Avoid mailto: parameters (for example ?bcc=) smuggled in through the email field. */
export function safeMailHref(value: string) {
  return /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(value) ? `mailto:${value}` : null
}
