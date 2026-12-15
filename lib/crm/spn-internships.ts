import 'server-only'
import { createClient } from '@supabase/supabase-js'
import { PAGE_SIZE, type ListParams } from './submissions'
import type { InternshipApplication, InternshipListRow } from './spn-internship-view'

/** The SPN Internships space only ever exposes internship applications. */
const SUBMISSION_TYPE = 'internship'

/** Service-role client. Every caller must pass requireSpnStaff() first. */
function service() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Supabase service credentials are not configured')
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
}

const text = (value: unknown) => typeof value === 'string' ? value.trim() : typeof value === 'number' ? String(value) : ''
const fullName = (first: unknown, last: unknown) => [text(first), text(last)].filter(Boolean).join(' ') || 'Unknown'
const formData = (value: unknown) => value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {}

function listRow(row: Record<string, unknown>): InternshipListRow {
  const form = formData(row.form_data)
  return {
    id: String(row.id),
    name: fullName(row.first_name, row.last_name),
    email: text(row.email),
    status: text(row.status) || 'pending',
    date: text(row.created_at),
    education: [form.current_status, form.university, form.course, form.graduation_year].map(text).filter(Boolean).join(' · '),
  }
}

export async function listInternshipApplications(params: ListParams): Promise<{ rows: InternshipListRow[]; count: number }> {
  const db = service()
  const filtered = (head = false) => {
    let query = db.from('spn_submissions')
      .select(head ? 'id' : 'id, first_name, last_name, email, status, created_at, form_data', { count: 'exact', ...(head ? { head: true } : {}) })
      .eq('submission_type', SUBMISSION_TYPE)
    if (params.q) query = query.or(['first_name', 'last_name', 'email'].map(column => `${column}.ilike.%${params.q}%`).join(','))
    if (params.status) query = query.eq('status', params.status)
    return query
  }
  const ascending = params.direction === 'oldest'
  const start = (params.page - 1) * PAGE_SIZE
  const result = await filtered().order('created_at', { ascending, nullsFirst: false }).order('id', { ascending }).range(start, start + PAGE_SIZE - 1)
  if (result.error) {
    // A page past the end is an empty page, not an outage.
    if (result.error.code === 'PGRST103' && start > 0) {
      const counted = await filtered(true)
      const total = counted.count ?? 0
      if (!counted.error && Number.isSafeInteger(total) && start >= total) return { rows: [], count: total }
    }
    console.error('[dashboard/spn] list failed:', result.error.code)
    throw new Error('Unable to load applications. Please try again or contact your administrator.')
  }
  return { rows: ((result.data ?? []) as unknown as Record<string, unknown>[]).map(listRow), count: result.count ?? 0 }
}

export async function getInternshipApplication(id: string): Promise<InternshipApplication | null> {
  // spn_submissions.id is a bigserial; anything else cannot be an application.
  if (!/^[0-9]{1,18}$/.test(id)) return null
  const { data, error } = await service().from('spn_submissions').select('*').eq('id', id).eq('submission_type', SUBMISSION_TYPE).maybeSingle()
  if (error) {
    console.error('[dashboard/spn] detail failed:', error.code)
    throw new Error('Unable to load this application. Please try again or contact your administrator.')
  }
  if (!data) return null
  const row = data as Record<string, unknown>
  return {
    id: String(row.id),
    name: fullName(row.first_name, row.last_name),
    email: text(row.email),
    phone: text(row.phone),
    status: text(row.status) || 'pending',
    createdAt: text(row.created_at),
    internalNotes: text(row.internal_notes),
    source: text(row.source),
    pageUrl: text(row.page_url),
    fields: formData(row.form_data),
  }
}
