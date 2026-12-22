import TacticalCalendar from "./TacticalCalendar"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Navbar } from "@/components/navbar"
import { FooterSection } from "@/components/footer-section"
import { FAQSection } from "@/components/faq-section"

const assets = "/sikh-tactical-assets"
const description = "Hikes, airsoft and team challenges that build fitness, resilience and a stronger link to Sikh values."
const title = "Sikh Tactical | Devanhaar"

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "https://devanhaar.com/St" },
  openGraph: { title, description, url: "https://devanhaar.com/St", images: [assets + "/img/g-valley.webp"] },
}

const programmes = [
  { name: "Hikes", status: "More planned", copy: "Our first hike covered 13 km and 600 m of climbing at Kinder Scout on 11 October 2026. A winter hike, the Yorkshire Three Peaks and the National Three Peaks are being planned." },
  { name: "Wolf Run", status: "Annual", copy: "Our team obstacle run. On 12 September 2026, 33 of us took on the 5K and 10K courses." },
  { name: "Airsoft", status: "Next date to come", copy: "Marshalled, team-based games. The first national tournament took place on 21 November 2026 at Hilston Park." },
  { name: "Boot Camp", status: "Provisional", copy: "A hands-on camp with practical challenges and teamwork. Provisionally 1 January 2027, with the date and eligibility to be confirmed." },
  { name: "Fitness challenges", status: "In planning", copy: "Bike rides, runs and other fitness challenges to test yourself and train alongside others." },
  { name: "Survival Series", status: "In planning", copy: "Camping, bushcraft and outdoor skills. Learn together, build self-reliance and connect with Sikh values." },
  { name: "Tactical Academy", status: "Dates provisional", copy: "Find out more about upcoming series and register interest for updates from the organisers." },
]

const experience = [
  ["Toughness and resilience", "Build confidence on hard ground, in bad weather and on tired legs."],
  ["Faith and identity", "Put Sikh values into practice through discipline, courage and service."],
  ["Outdoor skills", "Learn navigation and how to look after yourself and others outdoors."],
  ["Team challenge", "Back each other, share the load and finish together."],
  ["Sangat and community", "Come on your own or with friends and get to know people along the way."],
  ["Support and welfare", "Our team looks after safety and wellbeing throughout each event."],
]

const photos = [
  ["g-group", "The Sikh Tactical group together before the hike"],
  ["g-climb", "Walkers climbing a rocky path in autumn colours"],
  ["g-fall", "A small waterfall beside the path"],
  ["g-view", "A wide valley under heavy cloud"],
  ["g-tower", "A gritstone tower against a blue sky"],
  ["g-rocks", "Walkers on the gritstone edge above the valley"],
]

const faqs = [
  { question: "Is my place confirmed once I submit the form?", answer: "For paid events, your place is confirmed once payment has been made." },
  { question: "When’s the next event?", answer: "A Boot Camp is provisionally planned for 1 January 2027. Check the Sikh Tactical WhatsApp group for confirmed dates." },
  { question: "Do I need to be fit or experienced?", answer: "Hikes are graded. Choose one that suits you, go at your own pace and get support from the team." },
  { question: "Can I come if I don’t know anyone?", answer: "Yes. Many people come alone and leave with new friends." },
  { question: "What do I bring?", answer: "Confirmed participants receive a kit list. For hikes, bring proper hiking footwear." },
]

const container = "container mx-auto px-6 lg:px-12"
const section = "scroll-mt-28 py-16 md:py-24"
const eyebrow = "mb-3 text-sm font-semibold tracking-widest uppercase text-[#615d40]"
const heading = "mb-5 text-3xl font-bold tracking-tight md:text-5xl"
const primary = "inline-flex min-h-11 items-center justify-center rounded-md bg-[#b9b58d] px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-[#d2cea4]"

export default function SikhTacticalPage() {
  return <>
    <style>{`@font-face{font-family:"Sikh Tactical Stencil";src:url(data:font/woff;base64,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) format("woff");font-weight:400;font-display:swap}`}</style>
    <Navbar />
    <main className="pt-20 md:pt-24">
      <section className="relative isolate overflow-hidden bg-[#1C222E] text-white">
        <Image fill priority src={assets + "/img/g-valley.webp"} alt="" sizes="100vw" className="-z-20 object-cover object-[center_55%]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#1C222E] via-[#1C222E]/85 to-[#1C222E]/35" />
        <div className={container + " py-20 md:py-32"}>
          <Image src={assets + "/img/logo-white.webp"} alt="Sikh Tactical" width={70} height={72} className="mb-5 object-contain" />
          <p className="mb-3 text-sm font-semibold tracking-widest text-[#d2cea4] uppercase">Devanhaar presents · Sikh Tactical</p>
          <h1 style={{ fontFamily: '"Sikh Tactical Stencil", sans-serif' }} className="max-w-4xl text-[clamp(2.8rem,8vw,4.9rem)] font-normal uppercase leading-none tracking-[0.01em]">Step beyond the ordinary.</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-100">{description} Pick a programme, bring a mate and see what you can do.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a className={primary} href="#programmes">Discover the programmes</a>
            <a className="inline-flex min-h-11 items-center rounded-md border border-white/60 px-5 py-2.5 text-sm font-semibold hover:bg-white/10" href="#calendar">View calendar</a>
            <a className="inline-flex min-h-11 items-center rounded-md border border-white/60 px-5 py-2.5 text-sm font-semibold hover:bg-white/10" href="#academy">Academy interest</a>
          </div>
          <p className="mt-8 text-sm text-slate-100">Our first hike · Kinder Scout, Peak District · 11 October 2026</p>
        </div>
      </section>
      <section aria-label="Sikh Tactical highlights" className="border-b border-border bg-[#f4f4ef]">
        <dl className={container + " grid grid-cols-2 gap-5 py-6 md:grid-cols-4"}>
          {[["Faith. Strength. Discipline.", "Our values"], ["13 km", "Kinder Scout hike"], ["33", "Wolf Run runners"], ["21 Nov", "2026 airsoft tournament"]].map(([value, label]) =>
            <div key={label}><dt className="text-sm text-muted-foreground">{label}</dt><dd className="font-bold md:text-xl">{value}</dd></div>)}
        </dl>
      </section>
      <TacticalCalendar />
      <section id="about" className={container + " " + section + " grid items-center gap-10 md:grid-cols-2"}>
        <div>
          <p className={eyebrow}>About Sikh Tactical</p><h2 className={heading}>Fitness with purpose</h2>
          <div className="space-y-4 leading-relaxed text-muted-foreground">
            <p>Sikh Tactical brings people together through outdoor challenges and community. Everything we do comes back to three words: faith, strength and discipline.</p>
            <p>Whether it’s a ridge walk across the Peak District or a muddy obstacle run, the idea is the same. Push yourself a bit, and make friends that last longer than the day.</p>
            <p>You don’t have to be an athlete. Come as you are, go at your own pace and our team will support you along the way.</p>
          </div>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg"><Image fill src={assets + "/img/g-rocks2.webp"} alt="The Sikh Tactical hiking group on gritstone above the moors" sizes="(min-width: 768px) 50vw, 100vw" className="object-cover object-center" /></div>
      </section>
      <section id="recent-events" aria-labelledby="recent-events-heading" className={container + " scroll-mt-28"}>
        <h2 id="recent-events-heading" className={heading}>Recent events</h2>
        <article className="grid gap-8 rounded-xl bg-[#1C222E] p-7 text-white md:grid-cols-[3fr_2fr] md:p-12">
          <div><p className="mb-3 text-sm font-semibold uppercase tracking-widest text-[#d2cea4]">21 November 2026 · Hilston Park</p>
            <h3 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">First Ever Sikh National Airsoft Tournament</h3>
            <p className="mb-6 leading-relaxed text-slate-200">The inaugural tournament took place at Hilston Park, with teams competing in marshalled games. The next tournament date is provisional and registration is not open yet.</p>
            <a href="#contact" className={primary}>Get event updates</a>
          </div>
          <dl className="grid content-start gap-4 border-t border-white/20 pt-5 text-sm md:border-l md:border-t-0 md:pl-7 md:pt-0">
            <div><dt className="font-semibold">November entry fee</dt><dd className="text-slate-200">£49.99 per person</dd></div>
            <div><dt className="font-semibold">November age requirements</dt><dd className="text-slate-200">16+. Ages 16–17 needed a parent or guardian to register with them and attend.</dd></div>
            <div><dt className="font-semibold">Teams</dt><dd className="text-slate-200">Players could join a team or enter a team of eight.</dd></div>
          </dl>
        </article>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <article className="rounded-lg border border-border bg-card p-6">
            <p className="mb-2 text-sm font-semibold text-[#615d40]"><time dateTime="2026-10-11">11 October 2026</time> · Peak District</p>
            <h3 className="mb-2 text-xl font-semibold">Kinder Scout hike</h3>
            <p className="text-muted-foreground">Our first group hike covered 13 km with 600 m of climbing.</p>
            <a href="#gallery" className="mt-3 inline-block text-sm font-semibold underline underline-offset-4">See the hike photos</a>
          </article>
          <article className="rounded-lg border border-border bg-card p-6">
            <p className="mb-2 text-sm font-semibold text-[#615d40]"><time dateTime="2026-09-12">12 September 2026</time></p>
            <h3 className="mb-2 text-xl font-semibold">Wolf Run</h3>
            <p className="text-muted-foreground">33 of us took on the 5K and 10K obstacle courses.</p>
          </article>
        </div>
      </section>
      <section id="programmes" className={container + " " + section}>
        <p className={eyebrow}>What we run</p><h2 className={heading}>Our programmes</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {programmes.map(({name,status,copy}) => <article key={name} className="rounded-lg border border-border bg-card p-6">
            <p className="mb-2 text-sm font-semibold text-[#615d40]">{status}</p><h3 className="mb-2 text-xl font-semibold">{name}</h3><p className="leading-relaxed text-muted-foreground">{copy}</p>
            {name==="Tactical Academy"&&<a href="#academy" className="mt-4 inline-block font-semibold underline underline-offset-4">Register interest</a>}
          </article>)}
        </div>
      </section>
      <section id="experience" className={section + " bg-[#f4f4ef]"}>
        <div className={container}><p className={eyebrow}>What you’ll get out of it</p><h2 className={heading}>Built tough. Stronger together.</h2>
          <div className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {experience.map(([name,copy]) => <article key={name} className="border-t border-border pt-4"><h3 className="mb-2 font-semibold">{name}</h3><p className="leading-relaxed text-muted-foreground">{copy}</p></article>)}
          </div>
        </div>
      </section>
      <section id="gallery" className={container + " " + section}>
        <p className={eyebrow}>Moments from the hikes</p><h2 className={heading}>Kinder Scout, October 2026</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
          {photos.map(([name,alt]) => <a key={name} className="group relative block aspect-[4/3] overflow-hidden rounded-lg" href={assets + "/img/" + name + ".webp"}>
            <Image fill src={assets + "/img/" + name + ".webp"} alt={alt} sizes="(min-width: 768px) 33vw, 50vw" className="object-cover transition-transform group-hover:scale-105 motion-reduce:transition-none" />
          </a>)}
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {["Wolf Run","Sikh National Airsoft Tournament"].map(name=><article key={name} className="rounded-lg border border-border p-5"><h3 className="font-semibold">{name}</h3><p className="mt-2 text-sm text-muted-foreground">Event photography is not available yet.</p></article>)}
        </div>
      </section>
      <section className="bg-[#1C222E] py-16 text-white md:py-20">
        <div className={container + " grid items-center gap-8 md:grid-cols-[1fr_2fr]"}>
          <Image src={assets + "/img/kinder.webp"} alt="Kinder Scout hike poster showing 13 km and 600 m of climbing" width={650} height={750} className="mx-auto max-h-80 w-auto rounded-lg object-contain" />
          <div><h2 className={heading}>Everyone belongs</h2><div className="space-y-4 leading-relaxed text-slate-200">
            <p>Sikh Tactical is for everyone, whatever your background and wherever you are on your journey. You might hike every weekend or never have worn walking boots.</p>
            <p>Come on your own or bring friends. Either way, you’ll be part of one group and can go at your own pace.</p>
            <p>Age limits and parent or guardian consent vary by programme. Check the requirements when booking opens.</p>
          </div></div>
        </div>
      </section>
      <section className={container + " " + section}>
        <h2 className={heading}>Locations and travel</h2>
        <div className="grid gap-5 md:grid-cols-3">
          {[["Hikes","Our first hike was at Kinder Scout in the Peak District. Registered participants receive the location for each hike."],["Airsoft tournament","Hilston Park was listed for November 2026. The venue and timings for the next tournament will be shared when announced."],["Transport","If coaches are available, request transport when you enter. We’ll confirm pick-up points closer to the date."]].map(([name,copy]) =>
            <article key={name} className="rounded-lg border border-border p-6"><h3 className="mb-2 font-semibold">{name}</h3><p className="leading-relaxed text-muted-foreground">{copy}</p></article>)}
        </div>
      </section>
      <FAQSection items={faqs} subheading="What to know before taking part." />
      <section id="contact" className={container + " " + section}>
        <h2 className={heading}>Got a question before booking?</h2>
        <p className="mb-6 text-muted-foreground">We’re happy to help with programmes, transport and how to enter.</p>
        <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
          <a href="mailto:sikhtactical@gmail.com" className={primary}>Email Sikh Tactical</a>
          <a href="https://chat.whatsapp.com/E6vo1N3xZXZHnwJ9vTdkIc" className="underline underline-offset-4">Join the WhatsApp group</a>
          <a href="https://www.instagram.com/sikhtactical/" className="underline underline-offset-4">Follow on Instagram</a>
        </div>
        <p className="mt-8 text-sm text-muted-foreground">Sikh Tactical is part of <Link href="/" className="underline underline-offset-4">Devanhaar</Link>.</p>
      </section>
    </main>
    <FooterSection />
  </>
}

