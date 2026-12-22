"use client"
import {useRef,useState} from "react"

type Entry={title:string;start:string;end?:string;desc:string;time?:string;loc?:string;type:string}
const entries:Entry[]=[
  {
    "title": "Airsoft night",
    "start": "2026-12-18",
    "type": "airsoft",
    "desc": "The first game in our every-other-month airsoft series.",
    "time": "6:30pm to 10:30pm"
  },
  {
    "title": "Roots Boys Boot Camp",
    "start": "2026-12-19",
    "end": "2026-12-21",
    "type": "boot",
    "desc": "Three days, Saturday to Monday."
  },
  {
    "title": "Boot Camp",
    "start": "2027-01-01",
    "type": "boot",
    "desc": "Date and eligibility to be confirmed."
  },
  {
    "title": "Tactical Academy: Doomsday Series",
    "start": "2027-01-21",
    "type": "academy",
    "desc": "Supplies, water and power"
  },
  {
    "title": "Winter Hike",
    "start": "2027-01-23",
    "type": "hike",
    "desc": "A winter hike. The route and meeting point go out to everyone who registers."
  },
  {
    "title": "Tactical Academy: Doomsday Series",
    "start": "2027-02-04",
    "type": "academy",
    "desc": "Food, shelter and heat"
  },
  {
    "title": "Airsoft night",
    "start": "2027-02-12",
    "type": "airsoft",
    "desc": "Team-based tactical games on a Friday evening.",
    "time": "6:30pm to 10:30pm"
  },
  {
    "title": "Tactical Academy: Doomsday Series",
    "start": "2027-02-18",
    "type": "academy",
    "desc": "Skills, people and the country site"
  },
  {
    "title": "Fitness Challenge",
    "start": "2027-02-27",
    "type": "run",
    "desc": "A fitness challenge to test yourself and train alongside others."
  },
  {
    "title": "10k Run",
    "start": "2027-03-13",
    "type": "run",
    "desc": "A 10k run. Details go out to everyone who registers."
  },
  {
    "title": "Airsoft night",
    "start": "2027-04-09",
    "type": "airsoft",
    "desc": "Team-based tactical games on a Friday evening.",
    "time": "6:30pm to 10:30pm"
  },
  {
    "title": "Kaurs-only Hike",
    "start": "2027-04-24",
    "type": "hike",
    "desc": "A hike for Kaurs only."
  },
  {
    "title": "Yorkshire 3 Peaks",
    "start": "2027-05-29",
    "type": "hike",
    "desc": "A bank holiday weekend challenge."
  },
  {
    "title": "Airsoft night",
    "start": "2027-06-04",
    "type": "airsoft",
    "desc": "Team-based tactical games on a Friday evening.",
    "time": "6:30pm to 10:30pm"
  },
  {
    "title": "Summer Wolf Run",
    "start": "2027-06-12",
    "type": "run",
    "desc": "Our summer team obstacle run, held at Stanford Hall in Leicestershire.",
    "loc": "Stanford Hall, Leicestershire"
  },
  {
    "title": "Sikh National Airsoft Tournament",
    "start": "2027-07-17",
    "type": "airsoft",
    "desc": "Make a team, play a run of games and fight for the title, with marshals keeping it safe.",
    "loc": "Hilston Park, Monmouthshire"
  },
  {
    "title": "Airsoft night",
    "start": "2027-08-13",
    "type": "airsoft",
    "desc": "Team-based tactical games on a Friday evening.",
    "time": "6:30pm to 10:30pm"
  },
  {
    "title": "Camping",
    "start": "2027-08-28",
    "end": "2027-08-30",
    "type": "camp",
    "desc": "A camping weekend over the August bank holiday, with bushcraft taught on the weekend itself."
  },
  {
    "title": "National 3 Peaks",
    "start": "2027-09-11",
    "end": "2027-09-12",
    "type": "hike",
    "desc": "A weekend on the National Three Peaks."
  },
  {
    "title": "Airsoft night",
    "start": "2027-10-08",
    "type": "airsoft",
    "desc": "Team-based tactical games on a Friday evening.",
    "time": "6:30pm to 10:30pm"
  },
  {
    "title": "20 Mile Bike Ride",
    "start": "2027-10-16",
    "type": "run",
    "desc": "A 20 mile bike ride."
  },
  {
    "title": "Manhunt for students",
    "start": "2027-11-18",
    "type": "airsoft",
    "desc": "An evening manhunt for students, for local students.",
    "time": "Evening",
    "loc": "Venue to be confirmed"
  },
  {
    "title": "Airsoft night",
    "start": "2027-12-10",
    "type": "airsoft",
    "desc": "Team-based tactical games on a Friday evening.",
    "time": "6:30pm to 10:30pm"
  }
]
const categories:Record<string,[string,string]>={airsoft:["Airsoft","#282e37"],hike:["Hikes","#535b40"],run:["Fitness","#8a4735"],camp:["Camping","#69543d"],academy:["Tactical Academy","#64516a"],boot:["Boot Camp","#803e48"]}
const pad=(i:number)=>String(i).padStart(2,"0")
const label=(s:string)=>new Date(s+"T12:00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"})
function monthNow(){const d=new Date();return Math.min(12,Math.max(0,(d.getFullYear()-2027)*12+d.getMonth()+1))}

function AcademyInterest() {
  const [status,setStatus]=useState<"idle"|"sending"|"done"|"error">("idle")
  const [error,setError]=useState("")
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if(status==="sending") return
    const form=new FormData(event.currentTarget)
    const name=String(form.get("name")||"").trim()
    const email=String(form.get("email")||"").trim()
    const notes=String(form.get("notes")||"").trim()
    if(!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter your name and a valid email address.");setStatus("error");return
    }
    setStatus("sending");setError("")
    try {
      const response=await fetch("/api/contact",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({name,email,subject:"Tactical Academy — register interest",message:notes||"Tactical Academy interest registration",source_page:"Sikh Tactical",save_submission:true,form_fields:{project:"Sikh Tactical",interest_for:"Tactical Academy"}})
      })
      const result=await response.json().catch(()=>({}))
      if(!response.ok || result.success!==true) throw new Error(result.error||"Unable to save your details. Please try again.")
      setStatus("done")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to register your interest. Please try again.")
      setStatus("error")
    }
  }
  return <section id="academy" className="mt-8 grid scroll-mt-28 gap-6 rounded-2xl border border-[#d7d7cf] bg-white p-6 md:grid-cols-2 md:p-9">
    <div><p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#615d40]">Tactical Academy</p><h2 className="text-3xl font-bold tracking-tight">Register your interest</h2><p className="mt-3 leading-relaxed">Receive updates about the Academy and confirmed dates from the organisers. Registering interest is not a booking and no payment is taken.</p></div>
    {status==="done"?<div role="status" className="rounded-lg border border-[#d7d7cf] bg-[#f5f5f1] p-5"><h3 className="text-xl font-bold">Interest registered</h3><p className="mt-2">Your details have been saved. Thank you for registering your interest.</p></div>:<form onSubmit={submit} className="space-y-4" aria-busy={status==="sending"}>
      <label className="block text-sm font-semibold">Your name<input name="name" required maxLength={200} autoComplete="name" className="mt-1 block w-full rounded-lg border border-[#9d9975] bg-white p-3"/></label>
      <label className="block text-sm font-semibold">Email address<input name="email" type="email" required maxLength={254} autoComplete="email" className="mt-1 block w-full rounded-lg border border-[#9d9975] bg-white p-3"/></label>
      <label className="block text-sm font-semibold">Anything we should know? (optional)<textarea name="notes" rows={3} maxLength={1000} className="mt-1 block w-full rounded-lg border border-[#9d9975] bg-white p-3"/></label>
      <p className="text-xs">Your details will be used to respond to your interest registration.</p>
      {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={status==="sending"} className="rounded-lg bg-[#1c222e] px-5 py-3 font-semibold text-white disabled:opacity-50">{status==="sending"?"Submitting…":"Register interest"}</button>
    </form>}
  </section>
}

export default function TacticalCalendar(){
 const [m,setM]=useState(1)
 const [kind,filter]=useState("")
 const [date,select]=useState("")
 const modal=useRef<HTMLDialogElement>(null)
 const first=new Date(2027,m-1,1)
 const prefix=first.getFullYear()+"-"+pad(first.getMonth()+1)
 const list=entries.filter(e=>e.start.startsWith(prefix)&&(!kind||kind===e.type))
 const onDay=(day:string)=>list.filter(e=>e.start<=day&&(e.end||e.start)>=day)
 function show(day:string){select(day);modal.current?.showModal()}
 const control="rounded-lg border border-[#9d9975] px-3 py-2 font-semibold disabled:opacity-40 hover:bg-[#efefe9]"
 return <section id="calendar" className="scroll-mt-24 bg-[#f5f5f1] text-[#1c222e]">
 <div className="container mx-auto px-4 py-12 md:px-12 md:py-20">
 <h2 className="text-4xl font-bold tracking-tight">Calendar</h2>
 <p className="mb-6 mt-2">2027 dates are provisional and event bookings are not yet confirmed. Please check with the organisers before travelling.</p>
 <div className="rounded-2xl border border-[#d7d7cf] bg-white p-3 md:p-6">
 <div className="flex flex-wrap items-center justify-between gap-3">
 <h3 aria-live="polite" className="text-2xl font-semibold">{first.toLocaleDateString("en-GB",{month:"long",year:"numeric"})}</h3>
 <div className="flex gap-2"><button className={control} aria-label="Previous month" disabled={!m} onClick={()=>setM(m-1)}>‹</button><button className={control} onClick={()=>setM(monthNow())}>Today</button><button className={control} aria-label="Next month" disabled={m===12} onClick={()=>setM(m+1)}>›</button></div></div>
 <div className="my-5 flex flex-wrap gap-2">{["",...Object.keys(categories)].map(k=><button key={k} aria-pressed={kind===k} onClick={()=>filter(k)} className="flex items-center gap-2 rounded-full border border-[#d7d7cf] px-3 py-2 text-xs font-semibold aria-pressed:bg-[#1c222e] aria-pressed:text-white">{k&&<span className="h-2.5 w-2.5 rounded-full ring-1 ring-white" style={{background:categories[k][1]}}/>}{k?categories[k][0]:"All"}</button>)}</div>
 <div className="grid grid-cols-7 gap-1 text-center">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=><span key={d} className="py-2 text-xs font-bold">{d}</span>)}
 {Array.from({length:new Date(2027,m,0).getDate()},(_,i)=>{
 const day=prefix+"-"+pad(i+1), items=onDay(day)
 return <button key={day} style={{gridColumnStart:i===0?(first.getDay()+6)%7+1:undefined}} disabled={!items.length} aria-label={[label(day),...items.map(e=>e.title)].join(", ")} onClick={()=>show(day)} className="flex min-h-14 min-w-0 flex-col items-center gap-1 rounded-lg bg-[#e7e7dc] p-1 font-semibold enabled:hover:ring-2 enabled:hover:ring-[#757154] disabled:bg-[#f7f7f5] disabled:text-[#60636a] md:min-h-24 md:items-start md:p-2">{i+1}{items.map(e=><span key={e.title} style={{background:categories[e.type][1]}} className="h-2 w-2 rounded-full text-left text-xs text-white md:h-auto md:w-full md:rounded md:p-1"><span className="hidden md:block">{e.title}</span></span>)}</button>
 })}</div>
 <h3 className="mb-2 mt-6 text-xl font-bold">This month</h3>
 {!list.length&&<p>No events for this selection.</p>}
 {list.map(e=><button key={e.start+e.title} onClick={()=>show(e.start)} className="flex w-full flex-wrap justify-between gap-2 border-t border-[#deded6] py-4 text-left hover:underline"><strong>{e.title}</strong><span>{label(e.start)}{e.end?" – "+label(e.end):""} ›</span></button>)}
 </div><AcademyInterest /></div>
 <dialog ref={modal} aria-label="Event details" className="m-auto w-[92%] max-w-lg rounded-2xl bg-white p-6 text-[#1c222e] backdrop:bg-black/60">
 <button className={control+" float-right"} onClick={()=>modal.current?.close()}>Close</button>
 {onDay(date).map(e=><article key={e.title} className="space-y-3"><p className="text-sm font-semibold">{date.startsWith("2027")?"Provisional":"December 2026"}</p><h3 className="clear-both text-2xl font-bold">{e.title}</h3><p>{label(e.start)}{e.end?" – "+label(e.end):""} {e.time}</p><p>{e.loc}</p><p>{e.desc}</p></article>)}
 <a className="mt-5 inline-block rounded-lg bg-[#1c222e] px-4 py-3 text-white" href="#contact" onClick={()=>modal.current?.close()}>Contact the organisers</a>
 {onDay(date).some(e=>e.type==="academy")&&<a className="ml-2 mt-5 inline-block rounded-lg border border-[#9d9975] px-4 py-3 font-semibold" href="#academy" onClick={()=>modal.current?.close()}>Register interest</a>}
 </dialog></section>
}

