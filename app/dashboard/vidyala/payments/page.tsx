'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { VidyalaSubNav } from '@/components/dashboard/vidyala-sub-nav'

type Student={id:string;name:string;email:string;status:string;applied:string}
type Entry={id:number;student:string;kind:string;pence:number;ref:string|null;due:string|null;logged:string}
type Ledger={students:Student[];entries:Entry[]}
const fee=25000
const gbp=(n:number)=>'£'+(n/100).toFixed(2)
const date=(s:string)=>new Date(s).toLocaleDateString('en-GB',{timeZone:'Europe/London',day:'numeric',month:'short',year:'numeric'})
const input='rounded-md border border-input bg-background px-3 py-2 text-sm min-w-0'
const button='rounded-md bg-foreground px-4 py-2 text-background text-sm font-semibold disabled:opacity-50'
const actions:Record<string,string>={enrol:'Add successful applicant',payment:'Record verified payment',refund:'Record verified refund',plan:'Set agreed due date',cancel:'Remove from fee list'}
function summarise(s:Student,entries:Entry[]){
 const history=entries.filter(e=>e.student===s.id)
 const enrolled=history.filter(e=>['enrol','cancel'].includes(e.kind)).at(-1)
 const active=enrolled?.kind==='enrol'
 const paid=history.reduce((n,e)=>n+(e.kind==='refund'?-e.pence:e.kind==='payment'?e.pence:0),0)
 const due=active?fee-paid:0
 const plan=history.filter(e=>e.kind==='plan'&&e.id>(enrolled?.id||0)).at(-1)?.due
 const status=!active?'Not on fee list':!due?'Paid':paid?'Part paid':history.at(-1)?.kind==='refund'?'Refunded':plan?'Arrangement':'Outstanding'
 return {...s,history,active,paid,due,plan,statusLabel:status,version:history.at(-1)?.id||0}
}
function pennies(raw:string){return /^\d{1,3}(\.\d{1,2})?$/.test(raw)?Math.round(Number(raw)*100):0}

export default function Payments(){
 const [data,setData]=useState<Ledger|null>(null)
 const [busy,setBusy]=useState(false)
 const [message,setMessage]=useState('')
 const [query,setQuery]=useState('')
 const [scope,setScope]=useState('Fee list')
 const [selected,select]=useState('')
 const [op,action]=useState('')
 const [value,amount]=useState('')
 const [ref,reference]=useState('')
 const [deadline,setDeadline]=useState('')
 function clear(){action('');amount('');reference('');setDeadline('')}
 async function refresh(note=''){
  setBusy(true)
  try{
   const {data:result,error}=await createClient().rpc('vidyala_fees_2027')
   if(error||!result?.students||!result?.entries){setData(null);setMessage(error?.code==='42501'?'Only Vidyala managers and administrators can access payments.':'Payment records unavailable. Try again or contact an administrator.');return}
   setData(result);setMessage(note)
  }catch{setData(null);setMessage('Could not refresh. Check your connection.')}
  finally{setBusy(false)}
 }
 useEffect(()=>{void refresh()},[])
 const rows=(data?.students||[]).map(s=>summarise(s,data!.entries))
 const active=rows.filter(r=>r.active)
 const paid=active.reduce((n,r)=>n+r.paid,0)
 const total=active.length*fee
 const filtered=rows.filter(r=>(scope==='Applicants'?!r.active:scope==='Fee list'?r.active:scope==='Arrangements'?r.active&&r.plan&&r.due:r.statusLabel===scope)&&[r.name,r.email,r.id].some(t=>String(t).toLowerCase().includes(query.trim().toLowerCase())))
 const current=rows.find(r=>r.id===selected)
 const cash=op==='payment'||op==='refund'
 const pence=cash?pennies(value):0
 async function save(){
  if(!current||busy||!op)return
  if(cash&&(!pence||pence>(op==='payment'?current.due:current.paid)||!/^[-a-zA-Z0-9._:/]{3,120}$/.test(ref.trim()))){setMessage('Check the transaction reference and amount against the available balance.');return}
  setBusy(true)
  let note='Save not confirmed. Check the history before retrying.'
  try{
   const {data:result,error}=await createClient().rpc('vidyala_fees_2027',{op,student:current.id,amount:pence,ref:cash?ref.trim():null,deadline:op==='plan'?deadline:null,version:current.version})
   if(error?.code==='23505')note='That reference was already recorded. No duplicate saved.'
   else if(result?.saved){note='Saved for '+current.name+'. No email was sent.';setScope(op==='cancel'?'Applicants':'Fee list');setQuery('')}
   else if(error)note='Not saved. Review the latest balance, permissions and reference.'
  }catch{}finally{clear();await refresh(note)}
 }
 async function download(){
  try{
   const x=await import('xlsx')
   const book=x.utils.book_new()
   const report=filtered.map(r=>({ID:r.id,Student:r.name,Email:r.email,Status:r.statusLabel,'Fee GBP':r.active?250:0,'Net paid GBP':r.paid/100,'Balance GBP':r.due/100,'Agreed date':r.plan||''}))
   x.utils.book_append_sheet(book,x.utils.json_to_sheet(report),'Students')
   const history=filtered.flatMap(r=>r.history.map(e=>({ID:r.id,Action:e.kind,Reference:e.ref||'',GBP:e.pence/100,Logged:e.logged,Deadline:e.due||''})))
   if(history.length)x.utils.book_append_sheet(book,x.utils.json_to_sheet(history),'History')
   x.writeFile(book,'Vidyala-2027-fees.xlsx')
  }catch{setMessage('Export failed. Please retry.')}
 }
 const link=current&&current.active&&current.email?'mailto:'+encodeURIComponent(current.email)+'?subject='+encodeURIComponent('Sikhi Vidyala 2027 • '+(current.due?'Fee reminder':'Payment confirmation'))+'&body='+encodeURIComponent('Waheguru Ji Ka Khalsa, Waheguru Ji Ki Fateh Ji,\n\n'+(current.due?'Our records show a remaining balance of '+gbp(current.due)+' for the online course.'+(current.plan?' Your agreed payment date is '+date(current.plan)+'.':'')+' If you have already paid or need flexibility, please contact us privately.':'We confirm receipt of £250 for the Part-Time Online Sikhi Vidyala 2027 course. Thank you.')+' Residential weekends are not included.\n\nSikhi Vidyala Team · Devanhaar'):''
 return <div className="space-y-5">
 <h1 className="text-2xl font-bold">Sikhi Vidyala · Payments</h1>
 <VidyalaSubNav/>
 <p className="text-sm text-muted-foreground">Online course 2027 · £250 per student, excluding residential weekends. Proposed deadline: 1 January 2027.</p>
 <p className="rounded-lg border p-3 text-sm">Manual reconciliation. Verify completed transactions against the Sikhi Vidyala report in NowDonate. No automatic emails or charges.</p>
 {message&&<p role="status" className="rounded-lg bg-muted p-3">{message}</p>}
 {!data?<button className={button} disabled={busy} onClick={()=>refresh()}>{busy?'Loading…':'Reload payments'}</button>:<>
 <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[['On fee list',active.length],['Expected',gbp(total)],['Received less refunds',gbp(paid)],['Outstanding',gbp(total-paid)]].map(([title,num])=><div className="rounded-xl border p-4" key={title}><div className="text-sm text-muted-foreground">{title}</div><strong className="text-xl">{num}</strong></div>)}</div>
 <div className="flex flex-wrap items-center gap-2">
 <select className={input} value={scope} aria-label="Payment filter" onChange={e=>{setScope(e.target.value);select('');clear()}}>{['Fee list','Applicants','Outstanding','Part paid','Paid','Arrangements','Refunded'].map(x=><option key={x}>{x}</option>)}</select>
 <input aria-label="Search by name, ID or email" className={input+' grow'} placeholder="Name, ID or payment email" value={query} onChange={e=>{setQuery(e.target.value);select('');clear()}}/>
 <button className={input} disabled={busy} onClick={()=>{clear();void refresh()}}>Refresh</button>
 <button className={button} disabled={!filtered.length||busy} onClick={download}>Export Excel ({filtered.length})</button></div>
 {scope==='Applicants'&&<p className="text-sm">Select only applicants confirmed successful by the team. Adding someone here does not change their application or send a payment link.</p>}
 {current&&<section id="fee-review" className="space-y-3 rounded-xl border p-4">
 <button className="float-right underline" onClick={()=>{select('');clear()}}>Close</button>
 <h2 className="font-semibold">{current.name} · #{current.id}</h2>
 <p className="break-all text-sm">{current.email} · Application: {current.status} · {date(current.applied)}</p>
 <div className="flex flex-wrap gap-2">{(current.active?[...(current.due&&['pending','approved'].includes(current.status)?['payment','plan']:[]),current.paid?'refund':'cancel']:['pending','approved'].includes(current.status)?['enrol']:[]).map(k=><button disabled={busy} key={k} className={k===op?button:input} onClick={()=>{clear();action(k);setMessage('')}}>{actions[k]}</button>)}
 {link&&['approved','pending'].includes(current.status)&&<a href={link} className={input}>{current.due?'Draft reminder':'Draft confirmation'}</a>}</div>
 {op&&<form key={op+current.id} className="space-y-3 rounded-lg bg-muted p-4" onSubmit={e=>{e.preventDefault();void save()}}>
 <p className="font-semibold">{actions[op]} · {current.name}</p>
 {cash&&<div className="flex flex-wrap gap-3"><label>Amount (£)<input className={input+' block'} required inputMode="decimal" value={value} onChange={e=>amount(e.target.value)}/></label>
 <label>Unique {op} reference<input required className={input+' block w-full'} value={ref} maxLength={120} onChange={e=>reference(e.target.value)}/></label></div>}
 {op==='plan'&&<label>Next agreed date<input type="date" required min="2026-12-01" max="2028-12-31" className={input+' block'} value={deadline} onChange={e=>setDeadline(e.target.value)}/></label>}
 <label className="block text-sm"><input required type="checkbox"/> {cash?'I verified this completed transaction, amount and student against the payment report.':op==='enrol'?'I confirm this applicant has been accepted for the £250 online course.':'I confirm this change has been agreed.'}</label>
 <button className={button} disabled={busy}>Save record</button></form>}
 {current.history.slice().reverse().map(e=><p className="border-t pt-2 text-sm break-words" key={e.id}>{date(e.logged)} · {e.kind} {e.pence?gbp(e.pence):''} {e.ref} {e.due?'due '+date(e.due):''}</p>)}
 </section>}
 {!filtered.length?<div className="rounded-lg border p-6 text-center">{!active.length&&scope==='Fee list'?<button className="underline" onClick={()=>{setScope('Applicants');setQuery('')}}>No students on the fee list. Review applicants</button>:'No matching students'}</div>:
 <div className="overflow-auto rounded-lg border"><table className="w-full text-left text-sm"><thead className="bg-muted"><tr>{['Student','Status','Received','Balance','Agreed date',''].map(h=><th className="p-3" key={h}>{h}</th>)}</tr></thead>
 <tbody>{filtered.map(r=><tr className="border-t" key={r.id}><td className="p-3"><button className="text-left font-semibold underline" disabled={busy} onClick={()=>{select(r.id);clear();setMessage('');requestAnimationFrame(()=>document.getElementById("fee-review")?.scrollIntoView({block:"center"}))}}>{r.name} · #{r.id}</button><div>{r.email}</div></td><td className="p-3">{r.active?r.statusLabel:r.status}</td><td className="p-3">{gbp(r.paid)}</td><td className="p-3">{gbp(r.due)}</td><td className="p-3">{r.plan?date(r.plan):'—'}</td><td className="p-3"><button className={input} disabled={busy} onClick={()=>{select(r.id);clear();setMessage('');requestAnimationFrame(()=>document.getElementById("fee-review")?.scrollIntoView({block:"center"}))}}>Review</button></td></tr>)}</tbody></table></div>}
 </>}
 </div>
}
