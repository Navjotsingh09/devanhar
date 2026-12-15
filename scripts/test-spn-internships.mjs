import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)

function load(path, modules = {}, env = {}) {
  const js = ts.transpileModule(fs.readFileSync(path, 'utf8'), { fileName: path, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX } }).outputText
  const module = { exports: {} }
  vm.runInNewContext(js, { module, exports: module.exports, console, URL, URLSearchParams, Promise, process: { env }, require: name => name in modules ? modules[name] : require(name) })
  return module.exports
}

const access = load('lib/staff-programme-access.ts')
const navigation = load('lib/dashboard-navigation-access.ts', { './staff-programme-access': access })
const catalogue = load('lib/project-spaces.ts')

// ---------------------------------------------------------------- access model
test('SPN Internships is its own programme with a label and landing page', () => {
  assert.equal(access.PROGRAMME_LABELS.spn, 'SPN Internships')
  assert.equal(access.programmeHome(['spn']), '/dashboard/spn')
  assert.equal(access.programmeHome(['family', 'spn']), '/dashboard/family-initiative')
  assert.equal(access.programmeHome(['spn', 'blog']), '/dashboard/spn')
  assert.equal(access.programmeHome(['blog']), '/dashboard/blog')
})
test('SPN paths, including the project space, map to the spn programme', () => {
  for (const path of ['/dashboard/spn', '/dashboard/spn/42', '/dashboard/projects/sikh-professional-network']) assert.equal(access.programmeForPath(path), 'spn', path)
  for (const path of ['/dashboard/spnx', '/dashboard/projects/sikh-professional-networks', '/dashboard/submissions']) assert.notEqual(access.programmeForPath(path), 'spn', path)
})
test('only the SPN manager and administrators can open the SPN space', () => {
  const paths = ['/dashboard/spn', '/dashboard/spn/42', '/dashboard/projects/sikh-professional-network']
  for (const path of paths) {
    assert.equal(access.canVisitDashboard(path, ['spn']), true, path)
    assert.equal(access.canVisitDashboard(path, ['family', 'spn']), true, path)
    assert.equal(access.canVisitDashboard(path, ['family']), false, path)
    assert.equal(access.canVisitDashboard(path, ['kaurs', 'vidyala', 'newsletter', 'roots', 'blog']), false, path)
    assert.equal(access.canVisitDashboard(path, []), false, `${path} stays closed to unscoped general staff`)
    for (const role of ['admin', 'super_admin']) assert.equal(access.canVisitDashboard(path, [], role), true, `${role} ${path}`)
    assert.equal(access.canVisitDashboard(path, [], 'content_manager'), false, path)
  }
})
test('the SPN manager gets no broader dashboard access', () => {
  for (const path of ['/dashboard', '/dashboard/submissions', '/dashboard/roots', '/dashboard/users', '/dashboard/website', '/dashboard/vacancies', '/dashboard/family-initiative']) assert.equal(access.canVisitDashboard(path, ['spn']), false, path)
  const account = { role: 'programme_manager', programmes: ['family', 'spn'] }
  for (const path of ['/dashboard/spn', '/dashboard/spn/42', '/dashboard/family-initiative']) assert.equal(navigation.canOpenDashboardSection(path, account), true, path)
  for (const path of ['/dashboard/submissions', '/dashboard/users', '/dashboard/roots']) assert.equal(navigation.canOpenDashboardSection(path, account), false, path)
})
test('the sidebar project space opens the SPN applications list', () => {
  const found = catalogue.findProjectSpace('sikh-professional-network')
  assert.equal(found.space.title, 'SPN Internships')
  assert.equal(catalogue.projectSpacePath(found.space), '/dashboard/spn')
  assert.ok(fs.existsSync('app/dashboard/spn/page.tsx') && fs.existsSync('app/dashboard/spn/[id]/page.tsx'))
})

// ------------------------------------------------------------------ middleware
function middleware({ role = 'staff', programmes = [] } = {}) {
  const policy = access
  const client = { auth: { async getUser() { return { data: { user: { id: 'verified', email: 'staff@devanhaar.com' } }, error: null } } }, from(table) { return { select() { return { eq() { return table === 'admin_profiles' ? { maybeSingle: async () => ({ data: { role }, error: null }) } : Promise.resolve({ data: programmes.map(programme => ({ programme })), error: null }) } } } } } }
  const response = (status = 200, body) => ({ status, body, headers: new Headers(), cookies: { set() {}, getAll: () => [] } })
  const next = { NextResponse: { next: () => response(), json: (body, options) => response(options.status, body), redirect: url => response(307, String(url)) } }
  const module = { exports: {} }
  vm.runInNewContext(ts.transpileModule(fs.readFileSync('lib/supabase/middleware.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, { module, exports: module.exports, Headers, URL, Promise, process: { env: { NEXT_PUBLIC_SUPABASE_URL: 'https://fixture.invalid', NEXT_PUBLIC_SUPABASE_ANON_KEY: 'fixture' } }, require: name => name === '@/lib/staff-programme-access' ? policy : name === '@supabase/ssr' ? { createServerClient: () => client } : next })
  return (path, method = 'GET') => { const url = new URL('https://site.invalid' + path); url.clone = () => new URL(url); return module.exports.updateSession({ headers: new Headers(), cookies: { getAll: () => [], set() {} }, nextUrl: url, method }) }
}
test('SPN scope opens only the SPN pages and is sent back there from everything else', async () => {
  const run = middleware({ programmes: ['spn'] })
  for (const path of ['/dashboard/spn', '/dashboard/spn/42', '/dashboard/projects/sikh-professional-network']) assert.equal((await run(path)).status, 200, path)
  for (const path of ['/dashboard', '/dashboard/submissions', '/dashboard/roots', '/dashboard/users', '/dashboard/website']) assert.equal((await run(path)).body, 'https://site.invalid/dashboard/spn', path)
  for (const path of ['/api/crm/submissions/export', '/api/cms/sfi', '/api/spn-submissions']) assert.equal((await run(path, 'POST')).status, 403, path)
  assert.equal((await run('/dashboard/spn/42', 'POST')).status, 200)
})
test('Daljit-style mixed scope keeps Family and gains SPN without anything else', async () => {
  const run = middleware({ programmes: ['family', 'spn'] })
  for (const path of ['/dashboard/family-initiative', '/dashboard/spn', '/dashboard/spn/7']) assert.equal((await run(path)).status, 200, path)
  assert.equal((await run('/dashboard/submissions')).body, 'https://site.invalid/dashboard/family-initiative')
})
test('other scoped accounts and general staff cannot open the SPN space', async () => {
  for (const [account, home] of [[{ programmes: ['family'] }, '/dashboard/family-initiative'], [{ programmes: ['kaurs'] }, '/dashboard/kaurs'], [{ programmes: ['roots'] }, '/dashboard/roots'], [{ programmes: [] }, '/dashboard']]) {
    const run = middleware(account)
    assert.equal((await run('/dashboard/spn')).body, `https://site.invalid${home}`, JSON.stringify(account))
    assert.equal((await run('/dashboard/spn/42', 'POST')).status, 403, JSON.stringify(account))
  }
  for (const role of ['admin', 'super_admin']) for (const programmes of [[], ['family']]) assert.equal((await middleware({ role, programmes })('/dashboard/spn')).status, 200, `${role} ${programmes}`)
})

// ----------------------------------------------------------------------- guard
function redirect(path) { throw new Error('REDIRECT:' + path) }
const guard = value => load('lib/staff-programme-server.ts', { 'server-only': {}, '@/lib/supabase/server': {}, '@/lib/crm/request-staff': { getRequestStaff: async () => value }, 'next/navigation': { redirect } }).requireSpnStaff
const staff = (role, programmes, extra = {}) => ({ user: { id: 'u1' }, authError: null, profile: { data: { role }, error: null }, grants: { data: programmes.map(programme => ({ programme })), error: null }, ...extra })
const admitted = async value => JSON.parse(JSON.stringify(await guard(value)()))
test('requireSpnStaff admits administrators and the SPN manager only', async () => {
  for (const role of ['admin', 'super_admin']) for (const programmes of [[], ['family']]) assert.deepEqual(await admitted(staff(role, programmes)), { user: { id: 'u1' } }, `${role} ${programmes}`)
  assert.deepEqual(await admitted(staff('staff', ['spn'])), { user: { id: 'u1' } })
  assert.deepEqual(await admitted(staff('staff', ['family', 'spn'])), { user: { id: 'u1' } })
  for (const [role, programmes] of [['staff', []], ['staff', ['family']], ['staff', ['blog', 'roots']], ['content_manager', ['spn']], ['vacancies_only', ['spn']], ['disabled', ['spn']], ['unknown', ['spn']]])
    await assert.rejects(guard(staff(role, programmes))(), /REDIRECT:\/dashboard$/, `${role} ${programmes}`)
})
test('requireSpnStaff fails closed when identity or permissions cannot be verified', async () => {
  await assert.rejects(guard({ user: null, authError: null, profile: { data: null }, grants: { data: null } })(), /REDIRECT:\/auth\/login$/)
  await assert.rejects(guard(staff('admin', [], { authError: {} }))(), /REDIRECT:\/auth\/login$/)
  await assert.rejects(guard(staff('admin', [], { profile: { data: { role: 'admin' }, error: {} } }))(), /access_check_failed/)
  await assert.rejects(guard(staff('admin', [], { profile: { data: null, error: null } }))(), /access_check_failed/)
  await assert.rejects(guard(staff('staff', ['spn'], { grants: { data: null, error: {} } }))(), /access_check_failed/)
})

// ---------------------------------------------------------------------- loader
function fake(result) {
  const calls = []
  const builder = { select(columns, options) { calls.push(['select', columns, options]); return builder }, eq(column, value) { calls.push(['eq', column, value]); return builder }, or(expression) { calls.push(['or', expression]); return builder }, order(column, options) { calls.push(['order', column, options]); return builder }, range(from, to) { calls.push(['range', from, to]); return builder }, maybeSingle() { calls.push(['maybeSingle']); return Promise.resolve(Array.isArray(result) ? result.shift() : result) }, then(resolve) { resolve(Array.isArray(result) ? result.shift() : result) } }
  return { calls, client: { from(table) { calls.push(['from', table]); return builder } } }
}
const submissions = load('lib/crm/submissions.ts')
function loader(result, env = { NEXT_PUBLIC_SUPABASE_URL: 'https://fixture.invalid', SUPABASE_SERVICE_ROLE_KEY: 'fixture' }) {
  const db = fake(result)
  return { db, ...load('lib/crm/spn-internships.ts', { 'server-only': {}, '@supabase/supabase-js': { createClient: () => db.client }, './submissions': submissions, './spn-internship-view': view }, env) }
}
const view = load('lib/crm/spn-internship-view.ts', { './submissions': submissions })
const params = (input = {}) => submissions.listParams(input, 'spn_submissions')
const row = { id: 7, first_name: 'Test', last_name: 'Applicant', email: 'test@example.com', status: 'pending', created_at: '2026-12-15T10:00:00Z', form_data: { current_status: 'Student', university: 'Example University', course: 'Law', graduation_year: '2027' } }

test('the list is always pinned to internship applications and returns safe rows', async () => {
  const { db, listInternshipApplications } = loader({ data: [row], error: null, count: 1 })
  const result = await listInternshipApplications(params())
  assert.deepEqual(db.calls.filter(c => c[0] === 'from'), [['from', 'spn_submissions']])
  assert.ok(db.calls.some(c => c[0] === 'eq' && c[1] === 'submission_type' && c[2] === 'internship'))
  assert.deepEqual(db.calls.filter(c => c[0] === 'order').map(c => [c[1], c[2].ascending]), [['created_at', false], ['id', false]])
  assert.deepEqual(db.calls.find(c => c[0] === 'range'), ['range', 0, 24])
  assert.deepEqual(JSON.parse(JSON.stringify(result)), { count: 1, rows: [{ id: '7', name: 'Test Applicant', email: 'test@example.com', status: 'pending', date: '2026-12-15T10:00:00Z', education: 'Student · Example University · Law · 2027' }] })
})
test('search, status, order and page are applied without widening the type filter', async () => {
  const { db, listInternshipApplications } = loader({ data: [], error: null, count: 0 })
  await listInternshipApplications(params({ q: "O'Brien", status: 'approved', order: 'oldest', page: '3' }))
  assert.ok(db.calls.some(c => c[0] === 'eq' && c[1] === 'submission_type' && c[2] === 'internship'))
  assert.ok(db.calls.some(c => c[0] === 'eq' && c[1] === 'status' && c[2] === 'approved'))
  assert.ok(db.calls.some(c => c[0] === 'or' && c[1] === "first_name.ilike.%O'Brien%,last_name.ilike.%O'Brien%,email.ilike.%O'Brien%"))
  assert.deepEqual(db.calls.filter(c => c[0] === 'order').map(c => c[2].ascending), [true, true])
  assert.deepEqual(db.calls.find(c => c[0] === 'range'), ['range', 50, 74])
  const hostile = loader({ data: [], error: null, count: 0 }); await hostile.listInternshipApplications(params({ q: 'a,b),status.eq.x%_', status: 'x;drop' }))
  assert.ok(!hostile.db.calls.some(c => c[0] === 'or' && /[(),]x|%x/.test(c[1])))
  assert.ok(hostile.db.calls.some(c => c[0] === 'eq' && c[1] === 'status' && c[2] === 'xdrop'))
})
test('a page beyond the end is an empty page; real failures are generic and leak nothing', async () => {
  const past = loader([{ data: null, error: { code: 'PGRST103' } }, { data: null, error: null, count: 30 }])
  assert.deepEqual(JSON.parse(JSON.stringify(await past.listInternshipApplications(params({ page: '9' })))), { rows: [], count: 30 })
  const failed = loader({ data: null, error: { code: '42P01', message: 'relation "spn_submissions" does not exist' } })
  await assert.rejects(failed.listInternshipApplications(params()), error => !/spn_submissions|42P01|relation/.test(error.message) && /Unable to load applications/.test(error.message))
})
test('the service role is never used when it is not configured', async () => {
  const { db, listInternshipApplications } = loader({ data: [], error: null }, {})
  await assert.rejects(listInternshipApplications(params()), /not configured/)
  assert.deepEqual(db.calls, [])
})
test('detail lookups accept only numeric ids and only internship rows', async () => {
  const { db, getInternshipApplication } = loader({ data: { ...row, phone: '07123', internal_notes: 'Call back', source: 'SPN Internships page', page_url: 'https://www.devanhaar.com/sikhpn' }, error: null })
  for (const bad of ['', 'abc', '7 or 1=1', '7;', '-1', '1.5', '12345678901234567890', '../7']) assert.equal(await getInternshipApplication(bad), null, JSON.stringify(bad))
  assert.deepEqual(db.calls, [], 'invalid ids never reach the database')
  const found = JSON.parse(JSON.stringify(await getInternshipApplication('7')))
  assert.deepEqual(db.calls.filter(c => c[0] !== 'select'), [['from', 'spn_submissions'], ['eq', 'id', '7'], ['eq', 'submission_type', 'internship'], ['maybeSingle']])
  assert.equal(found.name, 'Test Applicant'); assert.equal(found.phone, '07123'); assert.equal(found.internalNotes, 'Call back'); assert.equal(found.fields.university, 'Example University')
  assert.equal(await loader({ data: null, error: null }).getInternshipApplication('8'), null)
  await assert.rejects(loader({ data: null, error: { code: 'XX000', message: 'secret detail' } }).getInternshipApplication('8'), error => !/secret/.test(error.message))
})

// ------------------------------------------------------------------ components
const Link = ({ prefetch, children, ...props }) => React.createElement('a', props, children)
const Form = ({ prefetch, children, ...props }) => React.createElement('form', props, children)
const recordStatus = load('components/dashboard/record-status.tsx', { '@/lib/crm/submissions': submissions })
const shared = { 'next/link': { default: Link }, 'next/form': { default: Form }, '@/lib/crm/submissions': submissions, '@/lib/crm/spn-internship-view': view, '@/components/dashboard/record-status': recordStatus }
const { SpnInternshipsList } = load('components/dashboard/spn-internships-list.tsx', shared)
const { SpnInternshipDetail } = load('components/dashboard/spn-internship-detail.tsx', shared)
const baseParams = { page: 1, q: '', status: '', direction: 'newest' }
const listRow = { id: '7', name: 'Test Applicant', email: 'test@example.com', status: 'pending', date: '2026-12-15T10:00:00Z', education: 'Student · Example University · Law · 2027' }

test('the list shows applicants, links to read-only details and offers no export or approval controls', () => {
  const html = renderToStaticMarkup(React.createElement(SpnInternshipsList, { params: baseParams, rows: [listRow], count: 1 }))
  for (const text of ['SPN Internships', 'Test Applicant', 'test@example.com', 'Student · Example University · Law · 2027', 'Pending', '15/12/2026', '1 application ·']) assert.ok(html.includes(text), text)
  assert.ok(html.includes('href="/dashboard/spn/7"'))
  assert.equal((html.match(/<button/g) || []).length, 1, 'only the filter submit button exists')
  assert.doesNotMatch(html, /Export|>Approve<|>Decline<|>Delete<|>Archive</)
  assert.doesNotMatch(html, /\/api\/crm\/submissions\/export/)
})
test('filters and pagination keep a clean, safe URL', () => {
  const html = renderToStaticMarkup(React.createElement(SpnInternshipsList, { params: { page: 2, q: 'ann', status: 'approved', direction: 'oldest' }, rows: [listRow], count: 60 }))
  assert.ok(html.includes('href="/dashboard/spn?q=ann&amp;status=approved&amp;order=oldest"'), 'previous page link')
  assert.ok(html.includes('href="/dashboard/spn?page=3&amp;q=ann&amp;status=approved&amp;order=oldest"'), 'next page link')
  assert.ok(html.includes('href="/dashboard/spn/7?page=2&amp;q=ann&amp;status=approved&amp;order=oldest"'), 'detail keeps the list state')
  assert.match(html, /<option value="approved" selected/)
  assert.match(html, /Page 2 of 3 · 60 matching applications/)
})
test('empty and error states are explicit', () => {
  assert.match(renderToStaticMarkup(React.createElement(SpnInternshipsList, { params: baseParams, rows: [], count: 0 })), /No applications yet\./)
  assert.match(renderToStaticMarkup(React.createElement(SpnInternshipsList, { params: { ...baseParams, q: 'zzz' }, rows: [], count: 0 })), /No matching applications on this page\./)
  const failed = renderToStaticMarkup(React.createElement(SpnInternshipsList, { params: baseParams, rows: [], count: 0, error: 'Please try again.' }))
  assert.match(failed, /role="alert"/); assert.doesNotMatch(failed, /<table/)
})
test('applicant-supplied text is escaped in the list', () => {
  const html = renderToStaticMarkup(React.createElement(SpnInternshipsList, { params: baseParams, rows: [{ ...listRow, name: '<img src=x onerror=alert(1)>', education: '<script>alert(1)</script>' }], count: 1 }))
  assert.doesNotMatch(html, /<img src=x|<script>/)
})
const application = { id: '7', name: 'Test Applicant', email: 'test@example.com', phone: '07123 456789', status: 'approved', createdAt: '2026-12-15T10:00:00Z', internalNotes: 'Strong CV', source: 'SPN Internships page', pageUrl: 'https://www.devanhaar.com/sikhpn', fields: { current_status: 'Recent graduate', university: 'Example University', course: 'Computer Science', graduation_year: '2026', areas_of_interest: ['Research', 'Technology'], motivation: 'Line one\nLine two', profile_link: 'https://linkedin.com/in/test', data_processing_consent: true, intake_note: 'Extra answer' } }
test('the detail view shows every submitted field, nothing hidden', () => {
  const html = renderToStaticMarkup(React.createElement(SpnInternshipDetail, { application, backHref: '/dashboard/spn?page=2' }))
  for (const text of ['Test Applicant', 'Approved', 'test@example.com', '07123 456789', '15 Dec 2026', 'Recent graduate', 'Example University', 'Computer Science', '2026', 'Research', 'Technology', 'Line one\nLine two', 'https://linkedin.com/in/test', 'Agreed to data storage', 'Yes', 'SPN Internships page', 'https://www.devanhaar.com/sikhpn', 'Application reference', 'Staff notes', 'Strong CV', 'Intake note', 'Extra answer']) assert.ok(html.includes(text), text)
  assert.ok(html.includes('href="/dashboard/spn?page=2"')); assert.ok(html.includes('href="mailto:test@example.com"'))
  assert.doesNotMatch(html, /<button|<form|<input/)
})
test('detail links are only created for safe URLs and addresses', () => {
  const html = renderToStaticMarkup(React.createElement(SpnInternshipDetail, { application: { ...application, email: 'a@b.co?bcc=evil@x.co', fields: { ...application.fields, profile_link: 'javascript:alert(1)' } }, backHref: '/dashboard/spn' }))
  assert.doesNotMatch(html, /href="mailto:|href="javascript:/i)
  assert.ok(html.includes('javascript:alert(1)'), 'still shown as plain text for the reader')
  const plain = renderToStaticMarkup(React.createElement(SpnInternshipDetail, { application: { ...application, fields: { ...application.fields, profile_link: 'linkedin.com/in/test' } }, backHref: '/dashboard/spn' }))
  assert.ok(plain.includes('linkedin.com/in/test')); assert.doesNotMatch(plain, /href="linkedin/)
  const external = renderToStaticMarkup(React.createElement(SpnInternshipDetail, { application, backHref: '/dashboard/spn' }))
  assert.match(external, /href="https:\/\/linkedin\.com\/in\/test"[^>]*rel="noopener noreferrer"/)
})
test('a sparse or old application still renders and escapes content', () => {
  const html = renderToStaticMarkup(React.createElement(SpnInternshipDetail, { application: { ...application, name: '<b>X</b>', email: '', phone: '', internalNotes: '', fields: { motivation: '<script>alert(1)</script>' } }, backHref: '/dashboard/spn' }))
  assert.doesNotMatch(html, /<b>X<\/b>|<script>/); assert.doesNotMatch(html, /Staff notes|Additional details/)
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'))
})
