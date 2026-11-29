import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

import { FooterSection } from "@/components/footer-section"
import { Navbar } from "@/components/navbar"
import { Button } from "@/components/ui/button"

const registrationUrl = "https://sikhtacticalairsoft.zite.so/"
const imagePath = "/sikh-tactical-assets/img"

export const metadata: Metadata = {
  title: "Sikh Tactical | Devanhaar",
  description: "Explore Sikh Tactical’s outdoor activities and access the Airsoft registration form.",
  alternates: { canonical: "https://devanhaar.com/sikh-tactical" },
}

const programmes = [
  { title: "Hikes", description: "Explore the outdoors with the sangat and build confidence at your own pace." },
  { title: "Wolf Run and fitness challenges", description: "Take on obstacle courses, runs and other fitness activities alongside the group." },
  { title: "Airsoft", description: "Find tournament registration details in the form below." },
  { title: "Outdoor skills", description: "Learn and practise outdoor skills together through camping and group activities." },
]

export default function SikhTacticalPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-background text-foreground">
        <section className="relative isolate flex min-h-[560px] items-end overflow-hidden bg-[#101b2d] text-white md:min-h-[650px]">
          <Image src={`${imagePath}/g-valley.webp`} alt="" fill priority sizes="100vw" className="object-cover" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#101b2d] via-[#101b2d]/70 to-[#101b2d]/20" />
          <div className="relative mx-auto w-full max-w-6xl px-6 pb-16 pt-36 md:pb-24 lg:px-12">
            <Link href="/projects" className="text-sm font-semibold text-amber-300 hover:underline">Devanhaar projects</Link>
            <h1 className="mt-4 text-4xl font-bold tracking-tight md:text-6xl">Sikh Tactical</h1>
            <p className="mt-5 max-w-xl text-lg text-white/90">
              Build fitness, resilience and friendships through outdoor activities with the sangat.
            </p>
            <Button asChild className="mt-8">
              <a href="#registration">Airsoft registration</a>
            </Button>
          </div>
        </section>

        <section aria-labelledby="programmes-heading" className="mx-auto max-w-6xl px-6 py-16 md:py-20 lg:px-12">
          <h2 id="programmes-heading" className="text-3xl font-bold tracking-tight md:text-4xl">What we do</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {programmes.map(({ title, description }) => (
              <article key={title} className="rounded-2xl border bg-card p-6 shadow-sm">
                <h3 className="text-xl font-semibold">{title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="registration" aria-labelledby="registration-heading" className="scroll-mt-32 border-y bg-muted/30 py-16 md:py-20">
          <div className="mx-auto max-w-6xl px-6 lg:px-12">
            <h2 id="registration-heading" className="text-3xl font-bold tracking-tight md:text-4xl">Airsoft registration</h2>
            <a href={registrationUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm font-semibold underline underline-offset-4">
              Open the registration form in a new tab
            </a>
            <iframe
              src={registrationUrl}
              title="Sikh Tactical Airsoft registration form"
              loading="lazy"
              className="mt-6 block h-[min(75svh,960px)] min-h-[480px] w-full rounded-2xl border bg-white"
            />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-6 py-16 lg:px-12">
          <h2 className="text-3xl font-bold tracking-tight">Contact Sikh Tactical</h2>
          <a href="mailto:sikhtactical@gmail.com" className="mt-4 inline-block font-semibold underline underline-offset-4">Email Sikh Tactical</a>
        </section>
      </main>
      <FooterSection hideContact />
    </>
  )
}
