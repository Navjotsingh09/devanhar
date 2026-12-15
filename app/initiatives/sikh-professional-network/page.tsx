import {getMigratedPageMetadata} from '@/lib/cms/page-seo-server'

import { applyPageCopy } from '@/lib/cms/copy-node'
import type {PageCopy} from '@/lib/cms/copy-schema'
import {getPublicPageCopy} from '@/lib/cms/copy-server'
import {withPageCopy} from '@/components/cms/page-copy-server'
import { InitiativePageLayout } from "@/components/initiative-page-layout"
import { SpnInternshipApplicationForm } from "@/components/spn-internship-application-form"

const intakeYear = 2027

const originalMetadata = {
  title: "SPN Internships | Devanhaar",
  description: `Apply for SPN's ${intakeYear} internships. Real world projects, genuine responsibility and regular mentoring for students and recent graduates.`,
}

export default async function SikhProfessionalNetworkPage({ cmsCopy: suppliedCopy }: {cmsCopy?:PageCopy} = {}) {
  const cmsCopy = suppliedCopy ?? await getPublicPageCopy('content-sikh-professional-network')

  return withPageCopy(((
    <InitiativePageLayout
      title="SPN Internships"
      tagline={`Real projects, genuine responsibility and regular mentoring. Applications are open for ${intakeYear}.`}
      heroImage="/initiatives/spn-1.png"
      ctaText="Apply Now"
      ctaHref="/sikhpn#apply"
      slug="sikh-professional-network"
      description={[
        "Devanhaar Internships are SPN’s structured work experience opportunities designed to help students and recent graduates develop the confidence, skills and professional experience needed to take the next step in their careers.",
        "Interns work on meaningful, real world projects within SPN and its wider network, gaining practical experience in areas such as project management, research, communications, marketing, events, technology and stakeholder engagement.",
        "The programme is designed to go beyond observation. Interns are given genuine responsibility, supported by regular mentoring and encouraged to contribute their own ideas while developing valuable workplace skills.",
        "Through the Devanhaar Internship programme, SPN aims to create a pathway for emerging talent to connect with experienced professionals, strengthen their CVs, build professional networks and gain experience that can help open doors to future opportunities.",
      ]}
      additionalSections={
        <section id="apply" className="scroll-mt-24 py-16 lg:py-24">
          <div className="container mx-auto px-6 lg:px-12">
            <div className="max-w-3xl">
              <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                {`Apply for the ${intakeYear} internships`}
              </h2>
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed mb-10">
                Tell us a little about yourself and the areas you would like to work in. Our team will review your application and be in touch by email.
              </p>
              <div className="rounded-2xl border border-border bg-muted/30 p-6 md:p-10">
                <SpnInternshipApplicationForm />
              </div>
            </div>
          </div>
        </section>
      }
      faqs={[
        {
          question: "Who are the internships for?",
          answer:
            "SPN Internships are for students and recent graduates who want to develop the confidence, skills and professional experience needed to take the next step in their careers.",
        },
        {
          question: "What will I work on?",
          answer:
            "Interns work on meaningful, real world projects within SPN and its wider network. You can gain practical experience in areas such as project management, research, communications, marketing, events, technology and stakeholder engagement.",
        },
        {
          question: "Will I be supported?",
          answer:
            "Yes. Interns are given genuine responsibility and are supported by regular mentoring. You are also encouraged to contribute your own ideas while developing valuable workplace skills.",
        },
        {
          question: "What happens after I apply?",
          answer:
            "Our team will review your application and be in touch by email with the outcome and next steps.",
        },
      ]}
    />
  )), cmsCopy)
}

export async function generateMetadata(){return getMigratedPageMetadata('content-sikh-professional-network',originalMetadata)}
