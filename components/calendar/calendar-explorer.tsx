"use client"
import { useMemo, useState } from "react"
import { CalendarDays, ChevronLeft, ChevronRight, Clock3, MapPin, ArrowUpRight, Download, Link2, Search, CalendarPlus, RefreshCw, Info } from "lucide-react"
import type { PublicCalendarEvent } from "@/lib/devanhaar-calendar"

const feedUrl="https://devanhaar.com/calender/feed.ics"
const weekdays=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]
const formatter=(date:string, options:Intl.DateTimeFormatOptions)=>new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/London",...options}).format(new Date(date))
function dateKey(iso:string) {return formatter(iso,{year:"numeric",month:"2-digit",day:"2-digit"}).split("/").reverse().join("-")}
const calendarViews = ["Week", "Month", "List"] as const
const shortDate = { day: "numeric", month: "short", year: "numeric" } as const
const time = { hour: "2-digit", minute: "2-digit" } as const
const civilKey = (date: Date) => date.toISOString().slice(0, 10)
function addDays(date: Date, days: number) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + days))
}
function weekStart(date: Date) {
  return addDays(date, -((date.getUTCDay() + 6) % 7))
}
function eventRange(event: PublicCalendarEvent) {
  const start = new Date(event.start).getTime()
  const last = new Date(Math.max(start, new Date(event.end).getTime() - 1)).toISOString()
  const key = event.allDay ? (value: string) => value.slice(0, 10) : dateKey
  return { event, first: key(event.start), last: key(last) }
}
type EventRange = ReturnType<typeof eventRange>

function weekSegments(week: Date, events: EventRange[], first: string, last: string) {
  const keys = weekdays.map((_, index) => civilKey(addDays(week, index)))
  const laneEnds: number[] = []
  return events.flatMap(range => {
    const from = keys.findIndex(key => key >= range.first && key >= first)
    const to = keys.reduce((index, key, day) => key <= range.last && key <= last ? day : index, -1)
    if (from < 0 || to < from) return []
    const free = laneEnds.findIndex(end => end < from)
    const lane = free < 0 ? laneEnds.length : free
    laneEnds[lane] = to
    return [{ ...range, from, to, lane }]
  })
}

function googleUrl(event:PublicCalendarEvent) {
  const stamp=(s:string)=>s.replace(/[-:]/g,"").replace(/\.\d{3}/,"")
  const start=event.allDay?event.start.slice(0,10).replace(/-/g,""):stamp(event.start)
  const end=event.allDay?event.end.slice(0,10).replace(/-/g,""):stamp(event.end)
  const query=new URLSearchParams({action:"TEMPLATE",text:event.title,dates:start+"/"+end,details:event.description,location:event.location})
  return "https://calendar.google.com/calendar/render?"+query.toString()
}
function outlookUrl(event:PublicCalendarEvent) {
  const query=new URLSearchParams({path:"/calendar/action/compose",rru:"addevent",subject:event.title,startdt:event.start,enddt:event.end,body:event.description,location:event.location})
  return "https://outlook.live.com/calendar/0/deeplink/compose?"+query.toString()
}
function eventDate(event:PublicCalendarEvent) {
  const range = eventRange(event)
  if (event.allDay) {
    const first = formatter(range.first, shortDate)
    const last = formatter(range.last, shortDate)
    return (first === last ? first : first + " – " + last) + " · All day"
  }
  const start = formatter(event.start, { weekday: "short", ...shortDate })
  const end = formatter(event.end, { weekday: "short", ...shortDate })
  const startTime = formatter(event.start, time)
  const endTime = formatter(event.end, time)
  return start === end
    ? `${start} · ${startTime}–${endTime} (UK)`
    : `${start}, ${startTime} – ${end}, ${endTime} (UK)`
}
export function CalendarExplorer({events,unavailable}:{events:PublicCalendarEvent[];unavailable:boolean}) {
  const today = new Date()
  const todayKey = dateKey(today.toISOString())
  const [cursor, setCursor] = useState(() => new Date(todayKey))
  const [selected,setSelected]=useState<string|null>(null)
  const [search,setSearch]=useState("")
  const [view,setView]=useState<(typeof calendarViews)[number]>("Month")
  const [copied,setCopied]=useState(false)
  const filtered=useMemo(()=>events.filter(e=>[e.title,e.location,e.description].join(" ").toLowerCase().includes(search.trim().toLowerCase())),[events,search])
  const ranges = useMemo(() => filtered.map(eventRange).sort((a, b) => a.first.localeCompare(b.first) || a.event.start.localeCompare(b.event.start)), [filtered])
  const selectedEvent = filtered.find(event => event.id === selected)
  const month = new Date(Date.UTC(cursor.getUTCFullYear(), cursor.getUTCMonth(), 1))
  const isWeek = view === "Week"
  const firstDay = isWeek ? weekStart(cursor) : month
  const lastDay = isWeek ? addDays(firstDay, 6) : new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0))
  const first = civilKey(firstDay)
  const last = civilKey(lastDay)
  const current = ranges.filter(range => range.first <= last && range.last >= first)
  const label = isWeek
    ? formatter(first, { day: "numeric", month: "short" }) + " – " + formatter(last, shortDate)
    : formatter(first, { month: "long", year: "numeric" })
  const weeks: Date[] = []
  for (let day = weekStart(firstDay); day <= lastDay; day = addDays(day, 7)) weeks.push(day)

  function navigate(direction: number) {
    if (isWeek) setCursor(addDays(cursor, 7 * direction))
    else setCursor(new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + direction, 1)))
    setSelected(null)
  }
  async function copy(){try{await navigator.clipboard.writeText(feedUrl);setCopied(true);setTimeout(()=>setCopied(false),2500)}catch{}}
  return <div>
    <section className="relative overflow-hidden bg-[#102b45] text-white">
      <div className="absolute -right-12 -top-20 h-72 w-72 rounded-full bg-[#d6a849]/15 blur-3xl"/>
      <div className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-20">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold tracking-widest uppercase"><CalendarDays className="h-4 w-4 text-[#f2cd6c]"/> Devanhaar Community</div>
        <h1 className="max-w-3xl text-4xl font-semibold tracking-tight md:text-6xl">Our events calendar</h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-white/75 md:text-lg">Discover what’s happening across Devanhaar. Explore upcoming events, save a date or subscribe to follow new additions and changes.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a className="inline-flex items-center gap-2 rounded-full bg-[#efbd3f] px-5 py-3 text-sm font-bold text-[#142c42] hover:bg-[#f7ca58]" href={feedUrl}><CalendarPlus className="h-4 w-4"/>Subscribe to full calendar</a>
          <a className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-semibold hover:bg-white/10" href={"https://calendar.google.com/calendar/u/0/r?cid="+encodeURIComponent(feedUrl)} target="_blank" rel="noopener noreferrer">Add to Google Calendar <ArrowUpRight className="h-4 w-4"/></a>
        </div>
      </div>
    </section>
    <div className="mx-auto max-w-7xl space-y-7 px-5 py-10 md:px-8 md:py-14">
      <section className="grid gap-4 rounded-2xl border bg-white p-5 shadow-sm md:grid-cols-[1fr_auto] md:items-center md:p-6" aria-label="Subscribe to Devanhaar calendar">
        <div><h2 className="text-xl font-semibold text-[#152c44]">Never miss a Devanhaar event</h2><p className="mt-1 text-sm leading-6 text-slate-600">Subscribe once to keep the calendar in your app. Unlike downloading an individual event, a subscription can refresh when the organiser updates Outlook. Refresh timing depends on your calendar app.</p></div>
        <div className="flex flex-wrap gap-2">
          <a className="rounded-lg bg-[#16334d] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#274c69]" href={"webcal://devanhaar.com/calender/feed.ics"}>Subscribe in calendar app</a>
          <button onClick={copy} className="inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium text-[#16334d] hover:bg-slate-50" type="button"><Link2 className="h-4 w-4"/>{copied?"Copied!":"Copy subscription link"}</button>
        </div>
      </section>
      {unavailable && <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900" role="status"><Info className="h-5 w-5 shrink-0"/> The Outlook calendar is temporarily unavailable. Please try refreshing later. No events have been invented or substituted.</div>}
      {!unavailable && events.length===0 && <div className="rounded-xl border bg-white p-5 text-sm text-slate-600">There are no published events within the upcoming calendar window.</div>}
      <section className="rounded-2xl border bg-white shadow-sm" aria-label="Devanhaar events">
        <div className="flex flex-col gap-4 border-b p-5 md:flex-row md:items-center md:justify-between md:p-6">
          <div><h2 className="text-2xl font-semibold text-[#152c44]">Explore events</h2><p className="mt-1 text-sm text-slate-500">Times shown in UK local time</p></div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative"><span className="sr-only">Search events</span><Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500"/><input className="w-48 rounded-lg border py-2 pl-9 pr-3 text-sm text-[#16334d] outline-offset-2 md:w-56" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search events"/></label>
            <div className="inline-flex rounded-lg border p-1" role="group" aria-label="Calendar view">
              {calendarViews.map(option => <button key={option} type="button" aria-pressed={view === option} className={"rounded-md px-3 py-1.5 text-sm " + (view === option ? "bg-[#16334d] text-white" : "text-slate-600 hover:bg-slate-50")} onClick={() => setView(option)}>{option}</button>)}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-slate-50/70 px-5 py-4 md:px-6">
          <h3 className="text-lg font-semibold text-[#152c44]" aria-live="polite">{label}</h3>
          <div className="flex items-center gap-2">
            <button type="button" className="rounded-lg border p-2 hover:bg-slate-50" onClick={() => navigate(-1)} aria-label={isWeek ? "Previous week" : "Previous month"}><ChevronLeft className="h-4 w-4"/></button>
            <button type="button" className="rounded-lg border px-3 py-2 text-xs hover:bg-slate-50" onClick={() => { setCursor(new Date(todayKey)); setSelected(null) }}>Today</button>
            <button type="button" className="rounded-lg border p-2 hover:bg-slate-50" onClick={() => navigate(1)} aria-label={isWeek ? "Next week" : "Next month"}><ChevronRight className="h-4 w-4"/></button>
          </div>
        </div>
        {view === "List" ? (
          <table className="w-full table-fixed border-collapse text-left text-sm">
            <caption className="sr-only">Events in {label}</caption>
            <thead className="border-b bg-slate-50 text-xs font-semibold text-slate-600">
              <tr><th scope="col" className="px-4 py-3 sm:px-6">Event</th><th scope="col" className="w-[46%] px-4 py-3 sm:w-[36%]">Date and time</th><th scope="col" className="hidden w-[24%] px-4 py-3 md:table-cell">Location</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {current.map(({event}) => <tr key={event.id} className="align-top hover:bg-slate-50 focus-within:bg-slate-50">
                <th scope="row" className="break-words px-4 py-4 sm:px-6">
                  <button type="button" onClick={() => setSelected(event.id)} className="text-left font-semibold text-[#15334d] underline-offset-4 hover:underline focus-visible:underline">{event.title}</button>
                  {event.location && <span className="mt-1 block text-xs font-normal text-slate-600 md:hidden">{event.location}</span>}
                </th>
                <td className="px-4 py-4 text-slate-700">{eventDate(event)}</td>
                <td className="hidden break-words px-4 py-4 text-slate-600 md:table-cell">{event.location || "—"}</td>
              </tr>)}
            </tbody>
          </table>
        ) : (
          <div className="overflow-x-auto p-3 md:p-5" role="region" aria-label={isWeek ? "Week grid" : "Month grid"} tabIndex={0}>
            <div className="min-w-[24rem]">
              <div className="mb-1 grid grid-cols-7 gap-1 rounded-lg bg-slate-100 text-center text-xs font-semibold text-[#15334d]">{weekdays.map(day => <div key={day} className="py-2.5">{day}</div>)}</div>
              <div className="grid gap-1">
                {weeks.map(week => {
                  const segments = weekSegments(week, current, first, last)
                  const lanes = Math.max(0, ...segments.map(segment => segment.lane + 1))
                  return <div key={civilKey(week)} className={"isolate grid grid-cols-7 gap-x-1 gap-y-1 pb-2 " + (isWeek ? "min-h-44" : "min-h-24 md:min-h-28")} style={{ gridTemplateRows: `1.75rem repeat(${lanes || 1}, minmax(1.75rem, auto)) 1fr` }}>
                    {weekdays.map((_, index) => {
                      const date = addDays(week, index)
                      const key = civilKey(date)
                      const visible = key >= first && key <= last
                      return <div key={key} className={"-z-10 -mb-2 rounded-lg border px-2 pt-1 text-xs font-medium " + (key === todayKey ? "border-amber-300 bg-amber-50 text-amber-900" : visible ? "border-slate-200 bg-white text-slate-700" : "border-slate-100 bg-slate-50")} style={{ gridColumn: index + 1, gridRow: "1 / -1" }}>
                        {visible && <time dateTime={key} aria-current={key === todayKey ? "date" : undefined}>{date.getUTCDate()}</time>}
                      </div>
                    })}
                    {segments.map(({event, from, to, lane, first: starts, last: ends}) => {
                      const continuesFrom = starts < civilKey(addDays(week, from))
                      const continuesTo = ends > civilKey(addDays(week, to))
                      const multiDay = starts !== ends
                      const showEndDate = multiDay && !continuesTo && to > from
                      const endDate = formatter(ends, { day: "numeric", month: "short" })
                      return <button
                        key={event.id}
                        type="button"
                        onClick={() => setSelected(event.id)}
                        title={event.title + " · " + eventDate(event)}
                        aria-label={event.title + " · " + eventDate(event) + (continuesFrom ? " · Continues from earlier" : "") + (continuesTo ? " · Continues beyond this row" : "")}
                        className={"flex min-w-0 items-center gap-1 border px-1.5 text-left text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 sm:gap-2 sm:px-2 " +
                          (multiDay ? "border-sky-200 bg-[#e3eff7] text-[#153a57] hover:bg-[#d4e8f6] " : "border-sky-100 bg-sky-50 text-[#153a57] hover:bg-sky-100 ") +
                          (continuesFrom ? "rounded-l-none border-l-0 " : "ml-1.5 rounded-l-md ") +
                          (continuesTo ? "rounded-r-none border-r-0" : "mr-1.5 rounded-r-md")}
                        style={{gridColumn: `${from + 1} / ${to + 2}`, gridRow: lane + 2}}
                      >
                        {continuesFrom && <ChevronLeft aria-hidden="true" className="h-3 w-3 shrink-0"/>}
                        <span className="min-w-0 flex-1 truncate">{event.title}</span>
                        {showEndDate && <span aria-hidden="true" className="hidden shrink-0 border-l border-sky-300 pl-2 text-[11px] font-medium text-[#315675] md:inline">Ends {endDate}</span>}
                        {continuesTo && <ChevronRight aria-hidden="true" className="h-3 w-3 shrink-0"/>}
                      </button>
                    })}
                  </div>
                })}
              </div>
            </div>
          </div>
        )}
        {current.length === 0 && <p className="px-5 py-6 text-center text-sm text-slate-500">No events {isWeek ? "this week" : "this month"}.</p>}
      </section>
      <section className="grid gap-5 md:grid-cols-[1fr_320px]">
        <div className="rounded-2xl border bg-white p-5 shadow-sm md:p-6"><h2 className="text-xl font-semibold text-[#152c44]">Upcoming events</h2><div className="mt-4 divide-y">{filtered.filter(e=>new Date(e.end).getTime()>=today.getTime()).slice(0,8).map(e=><button className="flex w-full items-start gap-4 py-4 text-left hover:bg-slate-50" key={e.id} onClick={()=>setSelected(e.id)} type="button"><span className="mt-1 rounded-lg bg-[#fdf4db] p-2 text-[#a8791e]"><CalendarDays className="h-5 w-5"/></span><span className="flex-1"><span className="block font-semibold text-[#15334d]">{e.title}</span><span className="mt-1 block text-sm text-slate-500">{eventDate(e)}{e.location?" · "+e.location:""}</span></span><ChevronRight className="mt-2 h-4 w-4 text-slate-500"/></button>)}{filtered.filter(e=>new Date(e.end).getTime()>=today.getTime()).length===0&&<p className="py-8 text-sm text-slate-500">No upcoming events are currently published.</p>}</div></div>
        <aside className="self-start rounded-2xl bg-[#f4eee2] p-6"><RefreshCw className="h-6 w-6 text-[#a8791e]"/><h2 className="mt-4 text-lg font-semibold text-[#15334d]">How subscriptions work</h2><p className="mt-3 text-sm leading-7 text-[#43546a]">Choose “Subscribe in calendar app” or copy the subscription link into Google, Apple Calendar or Outlook. New and updated events will appear when your calendar service refreshes. An individual event download is a one-time copy, not a live subscription.</p></aside>
      </section>
    </div>
    {selectedEvent&&<div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setSelected(null)}}>
      <section role="dialog" aria-modal="true" aria-label={selectedEvent.title} className="max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl md:p-8">
        <div className="flex items-start justify-between gap-4"><span className="rounded-full bg-[#fdf4db] px-3 py-1 text-xs font-bold text-[#9a721f]">Devanhaar event</span><button type="button" onClick={()=>setSelected(null)} className="rounded-lg px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-100" aria-label="Close event details">Close ✕</button></div>
        <h2 className="mt-5 text-2xl font-semibold text-[#15334d] md:text-3xl">{selectedEvent.title}</h2>
        <div className="mt-5 space-y-3 text-sm text-[#45566a]"><p className="flex items-start gap-2"><Clock3 className="mt-0.5 h-4 w-4 shrink-0"/>{eventDate(selectedEvent)}</p>{selectedEvent.location&&<p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0"/>{selectedEvent.location}</p>}</div>
        {selectedEvent.description&&<p className="mt-6 whitespace-pre-wrap break-words border-t pt-5 text-sm leading-7 text-slate-700">{selectedEvent.description}</p>}
        {selectedEvent.url&&<a className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-blue-700 underline" href={selectedEvent.url} target="_blank" rel="noopener noreferrer">Event website <ArrowUpRight className="h-4 w-4"/></a>}
        <div className="mt-7 border-t pt-5"><p className="mb-3 text-sm font-semibold text-[#15334d]">Add this event to your calendar</p><div className="flex flex-wrap gap-2"><a className="inline-flex items-center gap-2 rounded-lg bg-[#16334d] px-4 py-2.5 text-sm font-semibold text-white" href={"/calender/event.ics?id="+encodeURIComponent(selectedEvent.id)}><Download className="h-4 w-4"/>Apple / ICS</a><a className="rounded-lg border px-4 py-2.5 text-sm font-medium" href={googleUrl(selectedEvent)} target="_blank" rel="noopener noreferrer">Google Calendar</a><a className="rounded-lg border px-4 py-2.5 text-sm font-medium" href={outlookUrl(selectedEvent)} target="_blank" rel="noopener noreferrer">Outlook</a></div><p className="mt-3 text-xs text-slate-500">This adds only the selected event. Subscribe to the full calendar to receive subsequent changes.</p></div>
      </section>
    </div>}
  </div>
}
