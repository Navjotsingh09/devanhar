import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createRequire } from 'node:module'
const require=createRequire(import.meta.url)
function load(path,modules={}){const module={exports:{}};vm.runInNewContext(ts.transpileModule(fs.readFileSync(path,'utf8'),{fileName:path,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText,{module,exports:module.exports,require:n=>n in modules?modules[n]:require(n)});return module.exports}
const programme=load('lib/staff-programme-access.ts')
const access=load('lib/dashboard-navigation-access.ts',{'./staff-programme-access':programme})
const paths=['/dashboard','/dashboard/submissions','/dashboard/emergency','/dashboard/vacancies','/dashboard/roots','/dashboard/wolfrun','/dashboard/recovery-payments','/dashboard/website','/dashboard/blog','/dashboard/products','/dashboard/orders','/dashboard/family-initiative','/dashboard/vidyala','/dashboard/kaurs','/dashboard/newsletter','/dashboard/spn','/dashboard/spn/123','/dashboard/projects/sikh-professional-network','/dashboard/users','/dashboard/settings','/dashboard/website/sfi']
for(const grants of [[],['family'],['vidyala'],['kaurs'],['newsletter'],['spn'],['family','vidyala'],['family','spn']])for(const role of ['staff','admin','super_admin','vacancies_only','content_manager'])test(`navigation never opens routes beyond server programme and role boundary: ${role}/${grants.join(',')}`,()=>{for(const path of paths){const allowed=access.canOpenDashboardSection(path,{role,programmes:grants});if(allowed){assert.equal(programme.canVisitDashboard(path,grants,role),true);if(role==='vacancies_only')assert.equal(path,'/dashboard/vacancies');if(['/dashboard/users','/dashboard/settings'].includes(path))assert.ok(['admin','super_admin'].includes(role))}}})
test('multiple programme assignments preserve each assigned section',()=>{const user={role:'programme_manager',programmes:['family','vidyala']};for(const p of ['/dashboard/family-initiative/retreat','/dashboard/vidyala/webinar'])assert.equal(access.canOpenDashboardSection(p,user),true);for(const p of ['/dashboard/roots','/dashboard/kaurs','/dashboard/users'])assert.equal(access.canOpenDashboardSection(p,user),false)})
test('admin-only sections remain locked for ordinary staff',()=>{for(const p of ['/dashboard/users','/dashboard/users/record','/dashboard/settings']){assert.equal(access.canOpenDashboardSection(p,{role:'staff'}),false);assert.equal(access.canOpenDashboardSection(p,{role:'admin'}),true)}})
test('SFI editor needs verified assignment and never bypasses programme scope',()=>{assert.equal(access.canOpenDashboardSection('/dashboard/website/sfi',{role:'content_manager'}),false);assert.equal(access.canOpenDashboardSection('/dashboard/website/sfi',{role:'content_manager',canEditSfi:true}),true);assert.equal(access.canOpenDashboardSection('/dashboard/website/sfi',{role:'admin',canEditSfi:true,programmes:['family']}),true)})
test('unknown roles and external destinations remain locked',()=>{assert.equal(access.canOpenDashboardSection('/dashboard',{role:'unknown'}),false);assert.equal(access.canOpenDashboardSection('https://example.org',{role:'admin'}),false)})
function menuButton({asChild,isActive,children,...props}){return asChild?React.cloneElement(children,props):React.createElement('button',props,children)}
const Link=({prefetch,children,...props})=>React.createElement('a',props,children)
const dummy=({children})=>React.createElement('div',null,children)
const Dialog=({open,children})=>open?React.createElement('div',null,children):null
const ui=load('components/dashboard/sidebar-access.tsx',{'next/link':{default:Link},'@/components/ui/dialog':{Dialog,DialogContent:dummy,DialogDescription:dummy,DialogHeader:dummy,DialogTitle:dummy},'@/components/ui/sidebar':{SidebarMenuButton:menuButton},'@/lib/dashboard-navigation-access':access,'./navigation-pending':{NavigationPending:()=>null}})
const Icon=()=>React.createElement('span',null)
const render=(account,url)=>renderToStaticMarkup(React.createElement(ui.SidebarAccessProvider,{account},React.createElement(ui.AccessNavigationItem,{title:'Section',url,icon:Icon,active:false})))
test('restricted navigation is a labelled button with no href',()=>{const html=render({role:'staff',programmes:['family']},'/dashboard/roots');assert.match(html,/data-locked="true"/);assert.match(html,/aria-label="Section \(restricted\)"/);assert.match(html,/<button/);assert.doesNotMatch(html,/href=/)})
test('allowed navigation remains a real link',()=>{const html=render({role:'staff',programmes:['family']},'/dashboard/family-initiative');assert.match(html,/href="\/dashboard\/family-initiative"/);assert.doesNotMatch(html,/data-locked/)})
// Render the actual sidebar with plain UI primitives so role-based hiding is caught.
const sidebarPrimitives=Object.fromEntries(['Sidebar','SidebarContent','SidebarFooter','SidebarGroup','SidebarGroupContent','SidebarGroupLabel','SidebarHeader','SidebarMenu','SidebarMenuItem'].map(n=>[n,dummy]));sidebarPrimitives.SidebarMenuButton=menuButton
const full=load('components/dashboard/app-sidebar.tsx',{'./workspace-navigation.css':{},'next/link':{default:Link},'next/image':{default:()=>null},'next/navigation':{usePathname:()=>'/dashboard/vacancies',useRouter:()=>({push(){}})},'@/lib/supabase/client':{},'@/lib/staff-programme-access':programme,'@/lib/dashboard-navigation-access':access,'@/lib/project-spaces':load('lib/project-spaces.ts'),'./sidebar-access':ui,'@/components/ui/sidebar':sidebarPrimitives,'@/components/ui/collapsible':{Collapsible:dummy,CollapsibleTrigger:dummy,CollapsibleContent:dummy},'@/components/ui/dropdown-menu':{DropdownMenu:dummy,DropdownMenuContent:dummy,DropdownMenuItem:dummy,DropdownMenuTrigger:dummy},'@/components/ui/avatar':{Avatar:dummy,AvatarFallback:dummy}})
for(const role of ['vacancies_only','staff','admin'])test(`full programme inventory is visible for ${role}`,()=>{const html=renderToStaticMarkup(React.createElement(full.AppSidebar,{user:{role,email:'fixture@example.org',fullName:'Fixture'}}));for(const label of ['Sikh Family Initiative','Sikhi Vidyala','Kaurs','Monthly Newsletter','Roots Residential','Wolf Run','User Management','Settings'])assert.ok(html.includes(label),label);assert.ok(!html.includes('SPA Operations'));assert.ok(!html.includes('Sikh Padel Association'))})

const catalogue=load('lib/project-spaces.ts')
test('project catalogue covers all project families and keeps SPA separate',()=>{for(const id of ['singhs-camp','kaurs-camp','kids-camps','roots-residential','sikh-family-initiative','sikhi-vidyala','sikh-professional-network','university-projects','khalsa-catalyst','gurmat-academy','punjab-education-support','self-defence-academy','forums','sweb3','newsletter','wolfrun'])assert.ok(catalogue.findProjectSpace(id),id);assert.equal(catalogue.findProjectSpace('sikh-padel-association'),null)})
test('camp and family subprojects have the correct parent spaces',()=>{for(const [parent,ids] of [['singhs-camp',['singhs-camp-uk','singhs-camp-eu']],['kaurs-camp',['kaurs-camp-uk','kaurs-camp-eu']],['sikh-family-initiative',['sikh-family-retreat','sikh-family-extravaganza','wedding-fair']]])for(const id of ids)assert.equal(catalogue.findProjectSpace(id).parent.id,parent)})
test('project destinations resolve to real dashboard and public routes',()=>{const entries=catalogue.projectSpaces.flatMap(s=>[s,...(s.children||[])]);assert.equal(new Set(entries.map(s=>s.id)).size,entries.length);for(const space of entries){if(space.publicPath)assert.ok(fs.existsSync('app'+space.publicPath+'/page.tsx'),space.publicPath);for(const url of [catalogue.projectSpacePath(space),...(space.tools||[]).map(t=>t.url)]){if(url.startsWith('/dashboard/projects/'))assert.ok(catalogue.findProjectSpace(url.split('/').at(-1)));else if(url.includes('/forms/'))assert.ok(fs.existsSync('app/dashboard/roots/forms/[id]/responses/page.tsx'));else assert.ok(fs.existsSync('app'+url+'/page.tsx'),url)}}})
test('Kaurs subproject spaces preserve assigned-only access',()=>{for(const path of ['/dashboard/projects/kaurs-camp-uk','/dashboard/projects/kaurs-camp-eu']){assert.equal(programme.canVisitDashboard(path,['kaurs']),true);assert.equal(programme.canVisitDashboard(path,['family']),false);assert.equal(programme.canVisitDashboard(path,[]),false)}})


test('Roots sidebar selects only the deepest matching destination',()=>{const paths=['/dashboard/roots','/dashboard/roots/forms','/dashboard/roots/forms/fixture/responses'];assert.equal(access.activeNavigationPath('/dashboard/roots/forms/fixture/responses',paths),paths[2]);assert.equal(access.activeNavigationPath('/dashboard/roots/forms/fixture/responses/record',paths),paths[2]);assert.equal(access.activeNavigationPath('/dashboard/roots/forms',paths),paths[1]);assert.equal(access.activeNavigationPath('/dashboard/roots',paths),paths[0])})

for (const role of ['admin','super_admin']) test(`${role} has full programme access even with legacy assignments`,()=>{for(const programmes of [[],['family'],['kaurs']]) for(const path of paths.filter(p=>!p.includes('/website/sfi'))) assert.equal(access.canOpenDashboardSection(path,{role,programmes}),true)})

test('Content Managers cannot navigate to CRM data or assignment administration',()=>{for(const path of ['/dashboard','/dashboard/submissions','/dashboard/roots','/dashboard/users','/dashboard/website/assignments'])assert.equal(access.canOpenDashboardSection(path,{role:'content_manager',canEditSfi:true}),false);assert.equal(access.canOpenDashboardSection('/dashboard/website/sfi',{role:'content_manager',canEditSfi:true}),true)})


test('mixed programme/blog account gets a direct workspace blog link with no broader access',()=>{
 const account={role:'programme_manager',programmes:['kaurs','vidyala','newsletter','blog'],email:'fixture@example.org',fullName:'Fixture'}
 const html=renderToStaticMarkup(React.createElement(full.AppSidebar,{user:account,websiteEnabled:true}))
 assert.equal((html.match(/href="\/dashboard\/blog"/g)||[]).length,1)
 for(const path of ['/dashboard/blog','/dashboard/blog/new','/dashboard/blog/example/edit','/dashboard/kaurs','/dashboard/vidyala','/dashboard/newsletter'])assert.equal(access.canOpenDashboardSection(path,account),true,path)
 for(const path of ['/dashboard/users','/dashboard/settings','/dashboard/submissions','/dashboard/website/pages','/dashboard/roots'])assert.equal(access.canOpenDashboardSection(path,account),false,path)
})
test('blog-only scope has a usable landing page and general staff retain legacy blog access',()=>{
 assert.equal(programme.programmeHome(['blog']),'/dashboard/blog')
 assert.equal(programme.programmeHome(['kaurs','blog']),'/dashboard/kaurs')
 assert.equal(access.canOpenDashboardSection('/dashboard/blog',{role:'staff',programmes:[]}),true)
 assert.equal(access.canOpenDashboardSection('/dashboard/blog',{role:'staff',programmes:['kaurs']}),false)
})
