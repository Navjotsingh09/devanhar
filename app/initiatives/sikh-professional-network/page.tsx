import {getMigratedPageMetadata} from '@/lib/cms/page-seo-server'

import { applyPageCopy } from '@/lib/cms/copy-node'
import type {PageCopy} from '@/lib/cms/copy-schema'
import {getPublicPageCopy} from '@/lib/cms/copy-server'
import {withPageCopy} from '@/components/cms/page-copy-server'
import { InitiativePageLayout } from "@/components/initiative-page-layout"

const originalMetadata = {
  title: "Sikh Professional Network | Devanhaar",
  description:
    "Connecting Sikh professionals across industries through mentorship, networking, and career development.",
}

export default async function SikhProfessionalNetworkPage({ cmsCopy: suppliedCopy }: {cmsCopy?:PageCopy} = {}) {
  const cmsCopy = suppliedCopy ?? await getPublicPageCopy('content-sikh-professional-network')

  return withPageCopy(((
    <InitiativePageLayout
      title="Sikh Professional Network"
      tagline="Connecting Sikh professionals through mentorship, opportunity, and shared growth."
      heroImage="/initiatives/spn-1.png"
      ctaText="Connect With Us"
      ctaHref="/contact"
      slug="sikh-professional-network"
      description={[
        "Devanhaar Internships are SPN’s structured work experience opportunities designed to help students and recent graduates develop the confidence, skills and professional experience needed to take the next step in their careers.",
        "Interns work on meaningful, real world projects within SPN and its wider network, gaining practical experience in areas such as project management, research, communications, marketing, events, technology and stakeholder engagement.",
        "The programme is designed to go beyond observation. Interns are given genuine responsibility, supported by regular mentoring and encouraged to contribute their own ideas while developing valuable workplace skills.",
        "Through the Devanhaar Internship programme, SPN aims to create a pathway for emerging talent to connect with experienced professionals, strengthen their CVs, build professional networks and gain experience that can help open doors to future opportunities.",
      ]}
      highlights={[
        { title: "Mentorship", description: "Connect early-career professionals with experienced mentors across a range of industries." },
        { title: "Networking", description: "Create meaningful connections that lead to collaboration, guidance, and opportunity." },
        { title: "Career Development", description: "Support growth through conversations on leadership, progression, and professional confidence." },
        { title: "Community", description: "Build a professional network that remains grounded in shared Sikh values and collective uplift." },
      ]}
      faqs={[
        {
          question: "Who is Sikh Professional Network for?",
          answer:
            "It is for students, graduates, and working professionals who want to connect, learn, and grow alongside others in the Sikh community.",
        },
        {
          question: "What kind of support does it offer?",
          answer:
            "The project focuses on mentorship, relationship building, professional development, and creating access to people and opportunities.",
        },
        {
          question: "Do I need to be established in my career to join?",
          answer:
            "No. The network is valuable at every stage, from those exploring options to experienced professionals looking to give back.",
        },
      ]}
      galleryImages={[
        "/initiatives/spn-1.png",
        "/initiatives/spn-2.jpeg",
        "/initiatives/spn-3.png",
      ]}
    />
  )), cmsCopy)
}

export async function generateMetadata(){return getMigratedPageMetadata('content-sikh-professional-network',originalMetadata)}
