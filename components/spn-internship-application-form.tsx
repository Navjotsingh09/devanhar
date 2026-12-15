"use client"

import { useState } from "react"
import Link from "next/link"
import { CheckCircle2, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

const STATUS_OPTIONS = ["Student", "Recent graduate"]

const AREA_OPTIONS = [
  "Project management",
  "Research",
  "Communications",
  "Marketing",
  "Events",
  "Technology",
  "Stakeholder engagement",
]

const SPN_EMAIL = "hello@sikhpn.org"

function Field({
  id,
  label,
  required,
  hint,
  children,
}: {
  id: string
  label: string
  required?: boolean
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>
        {label}
        {required && <span className="text-red-600" aria-hidden="true"> *</span>}
      </Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

export function SpnInternshipApplicationForm() {
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [areas, setAreas] = useState<string[]>([])

  const toggleArea = (area: string) =>
    setAreas((current) =>
      current.includes(area) ? current.filter((a) => a !== area) : [...current, area],
    )

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    const fd = new FormData(e.currentTarget)
    if (fd.get("company")) {
      setSuccess(true)
      return
    }
    if (areas.length === 0) {
      setError("Please choose at least one area you are interested in.")
      return
    }

    const value = (name: string) => String(fd.get(name) ?? "").trim()

    setSubmitting(true)
    try {
      const res = await fetch("/api/spn-submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submission_type: "internship",
          first_name: value("first_name"),
          last_name: value("last_name"),
          email: value("email"),
          phone: value("phone"),
          current_status: value("current_status"),
          university: value("university"),
          course: value("course"),
          graduation_year: value("graduation_year"),
          areas_of_interest: areas,
          motivation: value("motivation"),
          profile_link: value("profile_link"),
          data_processing_consent: fd.get("consent") === "on",
          source: "SPN Internships page",
          page_url: window.location.href,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(
          typeof data?.error === "string" ? data.error : "We could not submit your application.",
        )
      }
      setSuccess(true)
    } catch (err) {
      const reason =
        err instanceof TypeError
          ? "We could not reach the server. Please check your connection and try again."
          : err instanceof Error
            ? err.message
            : "We could not submit your application."
      setError(`${reason} If the problem continues, please email ${SPN_EMAIL}.`)
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <div role="status" className="rounded-xl border border-green-200 bg-green-50 p-6 text-center">
        <CheckCircle2 className="mx-auto mb-3 h-10 w-10 text-green-600" />
        <h3 className="mb-1 text-lg font-semibold text-green-900">Application received</h3>
        <p className="text-sm text-green-800">
          Thank you for applying. Our team will review your application and be in touch by email.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <fieldset className="space-y-5">
        <legend className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          About you
        </legend>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field id="first_name" label="First name" required>
            <Input id="first_name" name="first_name" required maxLength={100} autoComplete="given-name" />
          </Field>
          <Field id="last_name" label="Last name" required>
            <Input id="last_name" name="last_name" required maxLength={100} autoComplete="family-name" />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field id="email" label="Email address" required>
            <Input id="email" name="email" type="email" required maxLength={254} autoComplete="email" />
          </Field>
          <Field id="phone" label="Phone number (optional)">
            <Input id="phone" name="phone" type="tel" maxLength={30} autoComplete="tel" />
          </Field>
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Your studies
        </legend>

        <div className="flex flex-col gap-3">
          <span id="current_status_label" className="text-sm font-medium text-foreground">
            I am currently a<span className="text-red-600" aria-hidden="true"> *</span>
          </span>
          <div role="radiogroup" aria-labelledby="current_status_label" className="flex flex-wrap gap-6">
            {STATUS_OPTIONS.map((option) => (
              <label key={option} className="inline-flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="current_status"
                  value={option}
                  required
                  className="h-4 w-4 accent-primary"
                />
                {option}
              </label>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field id="university" label="University or institution" required>
            <Input id="university" name="university" required maxLength={150} autoComplete="off" />
          </Field>
          <Field id="course" label="Course or field of study" required>
            <Input id="course" name="course" required maxLength={150} autoComplete="off" />
          </Field>
        </div>

        <div className="max-w-xs">
          <Field id="graduation_year" label="Graduation year" required hint="Expected or already achieved, for example 2027.">
            <Input
              id="graduation_year"
              name="graduation_year"
              required
              inputMode="numeric"
              pattern="(19|20)[0-9]{2}"
              title="Enter a four-digit year, for example 2027"
              maxLength={4}
              autoComplete="off"
            />
          </Field>
        </div>
      </fieldset>

      <fieldset className="space-y-5">
        <legend className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Your interests
        </legend>

        <div className="flex flex-col gap-3">
          <span id="areas_label" className="text-sm font-medium text-foreground">
            Areas you are interested in<span className="text-red-600" aria-hidden="true"> *</span>
          </span>
          <p className="-mt-1 text-xs text-muted-foreground">Select all that apply.</p>
          <div role="group" aria-labelledby="areas_label" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {AREA_OPTIONS.map((area) => (
              <label key={area} className="inline-flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={areas.includes(area)}
                  onChange={() => toggleArea(area)}
                  className="h-4 w-4 accent-primary"
                />
                {area}
              </label>
            ))}
          </div>
        </div>

        <Field id="motivation" label="Why would you like to join the programme?" required>
          <Textarea id="motivation" name="motivation" required rows={5} maxLength={2000} />
        </Field>

        <Field id="profile_link" label="LinkedIn profile or online CV (optional)">
          <Input
            id="profile_link"
            name="profile_link"
            inputMode="url"
            maxLength={300}
            placeholder="https://linkedin.com/in/..."
            autoComplete="off"
          />
        </Field>
      </fieldset>

      <div className="flex items-start gap-3">
        <input id="consent" name="consent" type="checkbox" required className="mt-1 h-4 w-4 accent-primary" />
        <Label htmlFor="consent" className="text-xs font-normal leading-relaxed text-muted-foreground">
          I agree to Devanhaar and the Sikh Professionals Network storing and using the information I have provided to
          consider my application. I can ask for it to be deleted at any time. See our{" "}
          <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="underline">
            privacy policy
          </Link>
          .<span className="text-red-600" aria-hidden="true"> *</span>
        </Label>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <Button type="submit" size="lg" disabled={submitting} className="w-full rounded-full px-8 md:w-auto">
        {submitting ? (
          <>
            <Loader2 className="animate-spin" /> Submitting...
          </>
        ) : (
          "Submit application"
        )}
      </Button>

      {/* Honeypot: last in the form so its hidden wrapper cannot affect spacing. */}
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
    </form>
  )
}
