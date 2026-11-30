import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import localFont from "next/font/local"
import { Navbar } from "@/components/navbar"
import { FooterSection } from "@/components/footer-section"
import { FAQSection } from "@/components/faq-section"

const captureIt = localFont({ src: "../../public/sikh-tactical-assets/fonts/capture-it.woff", display: "swap" })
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
  { name: "Airsoft", status: "Next date to come", copy: "Marshalled, team-based games. The first national tournament was scheduled for 21 November 2026 at Hilston Park." },
  { name: "Boot Camp", status: "Provisional", copy: "A hands-on camp with practical challenges and teamwork. Provisionally 1 January 2027, with the date and eligibility to be confirmed." },
  { name: "Fitness challenges", status: "In planning", copy: "Bike rides, runs and other fitness challenges to test yourself and train alongside others." },
  { name: "Survival Series", status: "In planning", copy: "Camping, bushcraft and outdoor skills. Learn together, build self-reliance and connect with Sikh values." },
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
const eyebrow = "mb-3 text-sm font-semibold tracking-widest uppercase text-amber-800"
const heading = "mb-5 text-3xl font-bold tracking-tight md:text-5xl"
const primary = "inline-flex min-h-11 items-center justify-center rounded-md bg-amber-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-300"

export default function SikhTacticalPage() {
  return <>
    <Navbar />
    <main className="pt-20 md:pt-24">
      <section className="relative isolate overflow-hidden bg-[#111827] text-white">
        <Image fill priority src={assets + "/img/g-valley.webp"} alt="" sizes="100vw" className="-z-20 object-cover object-[center_55%]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#111827] via-[#111827]/85 to-[#111827]/35" />
        <div className={container + " py-20 md:py-32"}>
          <Image src={assets + "/img/logo-white.webp"} alt="Sikh Tactical" width={70} height={72} className="mb-5 object-contain" />
          <p className="mb-3 text-sm font-semibold tracking-widest text-amber-300 uppercase">Devanhaar presents · Sikh Tactical</p>
          <h1 className={captureIt.className + " max-w-3xl text-5xl tracking-tight md:text-7xl"}>Step beyond the ordinary.</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-100">{description} Pick a programme, bring a mate and see what you can do.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a className={primary} href="#programmes">Discover the programmes</a>
            <a className="inline-flex min-h-11 items-center rounded-md border border-white/60 px-5 py-2.5 text-sm font-semibold hover:bg-white/10" href="#tournament">Tournament details</a>
          </div>
          <p className="mt-8 text-sm text-slate-100">Our first hike · Kinder Scout, Peak District · 11 October 2026</p>
        </div>
      </section>
      <section aria-label="Sikh Tactical highlights" className="border-b border-border bg-secondary/40">
        <dl className={container + " grid grid-cols-2 gap-5 py-6 md:grid-cols-4"}>
          {[["Faith. Strength. Discipline.", "Our values"], ["13 km", "Kinder Scout hike"], ["33", "Wolf Run runners"], ["21 Nov", "2026 airsoft tournament"]].map(([value, label]) =>
            <div key={label}><dt className="text-sm text-muted-foreground">{label}</dt><dd className="font-bold md:text-xl">{value}</dd></div>)}
        </dl>
      </section>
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
      <section id="tournament" className={container + " scroll-mt-28"}>
        <div className="grid gap-8 rounded-xl bg-[#111827] p-7 text-white md:grid-cols-[3fr_2fr] md:p-12">
          <div><p className="mb-3 text-sm font-semibold uppercase tracking-widest text-amber-300">21 November 2026 · Hilston Park</p>
            <h2 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">First Ever Sikh National Airsoft Tournament</h2>
            <p className="mb-6 leading-relaxed text-slate-200">The inaugural tournament was scheduled as a marshalled team event. A date for the next tournament is yet to be announced.</p>
            <a href="#contact" className={primary}>Get event updates</a>
          </div>
          <dl className="grid content-start gap-4 border-t border-white/20 pt-5 text-sm md:border-l md:border-t-0 md:pl-7 md:pt-0">
            <div><dt className="font-semibold">November entry fee</dt><dd className="text-slate-200">£49.99 per person</dd></div>
            <div><dt className="font-semibold">November age requirements</dt><dd className="text-slate-200">16+. Ages 16–17 needed a parent or guardian to register with them and attend.</dd></div>
            <div><dt className="font-semibold">Teams</dt><dd className="text-slate-200">Players could join a team or enter a team of eight.</dd></div>
          </dl>
        </div>
      </section>
      <section id="programmes" className={container + " " + section}>
        <p className={eyebrow}>What we run</p><h2 className={heading}>Our programmes</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {programmes.map(({name,status,copy}) => <article key={name} className="rounded-lg border border-border bg-card p-6">
            <p className="mb-2 text-sm font-semibold text-amber-800">{status}</p><h3 className="mb-2 text-xl font-semibold">{name}</h3><p className="leading-relaxed text-muted-foreground">{copy}</p>
          </article>)}
        </div>
      </section>
      <section id="experience" className={section + " bg-secondary/40"}>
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
      </section>
      <section className="bg-[#111827] py-16 text-white md:py-20">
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
