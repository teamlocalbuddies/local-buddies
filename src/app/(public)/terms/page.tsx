import type { Metadata } from 'next'
import Link from 'next/link'

import { LegalDocument, type LegalSection } from '@/components/legal/legal-document'

export const metadata: Metadata = {
  title: 'Terms of Service · Local Buddies',
  description: 'Draft terms for using Local Buddies for cultural exchange and in-person meetups.'
}

const sections: LegalSection[] = [
  {
    id: 'about-the-service',
    title: 'About the service',
    content: (
      <p>
        Local Buddies, also called Koshy, connects travelers and local residents for cultural
        experiences and language practice. You can discover locals, send a meetup request, chat
        about the plan and agree on a time and meeting point. This is a class project, not a travel
        agency, emergency service or professional tour booking service.
      </p>
    )
  },
  {
    id: 'your-account',
    title: 'Your account and eligibility',
    content: (
      <>
        <p>
          You must be at least 18 to use the app. Provide accurate account and profile details,
          verify your email, keep your password private and use only an account you are entitled to
          use. Do not impersonate another person or submit someone else’s identity information.
        </p>
        <p>
          One account can be used in Traveler or Local mode. Local guide access follows the app’s
          application and approval process. An approval indicator reflects that process; it is not a
          background check, endorsement or guarantee of someone’s conduct.
        </p>
      </>
    )
  },
  {
    id: 'respectful-use',
    title: 'Respectful use',
    content: (
      <>
        <p>Use the app for voluntary cultural exchange and language practice. You must not:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Harass, threaten, discriminate against, exploit or pressure other people.</li>
          <li>Send scams, spam, deceptive requests or unlawful content.</li>
          <li>
            Publish another person’s private messages, identity details or location without
            permission.
          </li>
          <li>
            Try to access accounts, messages or administrative features without authorization.
          </li>
        </ul>
        <p>
          Respect a declined invitation, a cancellation and anyone’s choice to stop a conversation.
        </p>
      </>
    )
  },
  {
    id: 'planning-meetups',
    title: 'Requests, plans and notifications',
    content: (
      <>
        <p>
          A meetup request does not oblige the other person to accept. After acceptance, use the
          meetup conversation to agree on a time and place. Proposals become an agreed plan when the
          other participant accepts them. Tell the other person if your plans change and use the
          app’s cancellation or rescheduling controls where available.
        </p>
        <p>
          The app sends service emails for requests, acceptance or refusal, proposed times,
          scheduled meetups and cancellations. Check the current plan in the app; an email may be
          delayed. Confirm “We met!” only when the meetup actually happened.
        </p>
      </>
    )
  },
  {
    id: 'meeting-safely',
    title: 'Meeting in person',
    content: (
      <p>
        You decide whether, where and with whom to meet. Choose a public place, make your own
        transport arrangements and consider telling someone you trust about your plans. Avoid
        sharing home addresses, financial details or identity numbers in profiles and chats. You can
        decline or leave a meetup if you feel uncomfortable. For an emergency, contact local
        emergency services; this app is not monitored as an emergency channel.
      </p>
    )
  },
  {
    id: 'costs-and-payments',
    title: 'Costs and payments',
    content: (
      <p>
        The app does not process payments, hold money or provide payment protection. Using Local
        Buddies does not by itself create an obligation to pay another member. Discuss any meal,
        activity or transport costs before meeting, and agree freely on how to handle them. Never
        pressure another member to pay or send money to secure a meetup.
      </p>
    )
  },
  {
    id: 'your-content',
    title: 'Profiles, messages and privacy',
    content: (
      <>
        <p>
          Only share information and content you have permission to use. You keep ownership of your
          content and allow the project to store and display it as needed to provide the features
          you use, such as showing your profile or delivering a meetup message.
        </p>
        <p>
          Read the{' '}
          <Link href="/privacy" className="font-semibold text-primary underline underline-offset-4">
            Privacy Policy
          </Link>{' '}
          before submitting personal information. Profile details and meetup plans have different
          audiences; identity application details are not a public profile field.
        </p>
      </>
    )
  },
  {
    id: 'access-and-availability',
    title: 'Access and availability',
    content: (
      <>
        <p>
          The team may restrict or suspend an account to address misuse or security concerns. The
          service is under development, so features may change, contain errors or be unavailable. It
          does not guarantee compatible matches, another person’s attendance or the safety or
          outcome of a meetup.
        </p>
        <p>
          These draft terms do not remove any rights or responsibilities that cannot be limited
          under applicable law. They do not introduce mandatory arbitration or a specific court
          jurisdiction; the operator and final legal terms remain to be confirmed before launch.
        </p>
      </>
    )
  },
  {
    id: 'changes-and-contact',
    title: 'Changes and contact',
    content: (
      <>
        <p>
          Revised drafts will be published here with an updated date. Material changes to the
          service or its data practices need review and appropriate notice before being applied;
          this draft does not authorize unrelated new uses of your information.
        </p>
        <p>
          A public support and privacy contact has not been designated yet. During class testing,
          raise questions, account concerns or safety reports through the project team’s existing
          course communication channel. The team must publish a working public contact before a
          public launch.
        </p>
      </>
    )
  }
]

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms of Service"
      introduction="A plain-language draft for using Local Buddies (Koshy) to meet people, exchange cultures and practice languages."
      sections={sections}
      relatedHref="/privacy"
      relatedLabel="Read the Privacy Policy"
    />
  )
}
