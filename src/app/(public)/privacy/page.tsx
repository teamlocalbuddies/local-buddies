import type { Metadata } from 'next'

import { LegalDocument, type LegalSection } from '@/components/legal/legal-document'

export const metadata: Metadata = {
  title: 'Privacy Policy · Local Buddies',
  description: 'How Local Buddies handles account, profile and meetup information.'
}

const sections: LegalSection[] = [
  {
    id: 'scope',
    title: 'What this policy covers',
    content: (
      <p>
        This policy describes how Local Buddies handles information. It covers account creation,
        profiles, local guide applications, meetup planning, messages and reviews.
      </p>
    )
  },
  {
    id: 'information',
    title: 'Information the app handles',
    content: (
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong className="font-semibold text-foreground">Account:</strong> name, email, email
          verification status and a password hash. The authentication system also stores session
          information, which can include IP address, browser information and expiry times.
        </li>
        <li>
          <strong className="font-semibold text-foreground">Profile:</strong> display name,
          nationality, date of birth, bio, native and learning languages, interests, and a selected
          city when applicable.
        </li>
        <li>
          <strong className="font-semibold text-foreground">Meetups:</strong> the people involved,
          city, practice language, availability dates, proposed and agreed times and meeting points,
          messages, status changes and completion confirmations.
        </li>
        <li>
          <strong className="font-semibold text-foreground">Reviews:</strong> the star rating and
          optional comment each participant leaves after a meetup.
        </li>
        <li>
          <strong className="font-semibold text-foreground">Local guide application:</strong> legal
          name, date of birth, nationality, ID type and ID number, plus application status and
          review information. The current form collects these details, not a document photo.
        </li>
      </ul>
    )
  },
  {
    id: 'purposes',
    title: 'Why this information is used',
    content: (
      <p>
        Account information supports sign-in, email verification and password resets. Profile
        details help people find compatible language partners and local guides. Meetup records and
        messages let the two participants arrange and manage their meeting. Application details
        support local guide review. Account status and technical records support access control and
        investigation of misuse. Local Buddies does not sell personal information or use it for
        advertising.
      </p>
    )
  },
  {
    id: 'visibility',
    title: 'Who can see what',
    content: (
      <>
        <p>
          Members can see the profile information shown by discovery and meetup screens, such as a
          display name, bio, city, languages, interests, ratings and reviews. Do not put private
          contact or identity details in a public-facing profile. Email addresses, full birth dates
          and ID application details are not included in the app’s public profile queries.
        </p>
        <p>
          Meetup details and chats are available to the participating traveler and local guide.
          Authorized administrators can review identity applications and manage accounts. Team
          operators with database access may also access stored information for service operation or
          support. Chats are not end-to-end encrypted, and recipients can copy or share what they
          receive, so avoid sending sensitive information.
        </p>
      </>
    )
  },
  {
    id: 'identity',
    title: 'Identity information needs extra care',
    content: (
      <p>
        The local guide application stores the ID details you enter for review; it does not just
        store an approval badge. These details are not shown to other members. Only provide them
        through the intended application form, never through a meetup chat.
      </p>
    )
  },
  {
    id: 'cookies',
    title: 'Cookies and temporary selections',
    content: (
      <>
        <p>
          Authentication cookies keep you signed in. The app also remembers your Traveler/Local mode
          and discovery destination in cookies for up to 30 days. You can remove cookies through
          your browser; blocking them can prevent sign-in or erase these preferences. Signing out
          clears the app’s mode and destination cookies.
        </p>
        <p>
          Onboarding photo and avatar choices currently stay only in the setup interface and are not
          saved to your profile. This policy will be updated if those features begin retaining
          information. The application currently has no advertising or analytics tracker
          integration.
        </p>
      </>
    )
  },
  {
    id: 'emails',
    title: 'Service emails',
    content: (
      <p>
        The app sends verification and password reset emails, plus meetup notifications for new
        requests, acceptance, refusal, time proposals, scheduling and cancellation. Notifications
        may contain display names, a request message, dates and meeting points. Your email address
        and the notification content are processed by the configured email service. These are
        service messages, not an agreement to receive marketing emails.
      </p>
    )
  },
  {
    id: 'providers-and-security',
    title: 'Storage, providers and security',
    content: (
      <>
        <p>
          Personal information is stored in the Local Buddies database. Hosted deployments use
          providers for hosting, database storage and transactional email; Local Buddies uses Neon
          for database hosting and Resend for email. Those providers process the information needed
          to deliver their services. Hosting and technical logs may include request and device
          information.
        </p>
        <p>
          Password hashing, server-side permission checks and restricted administrative routes help
          protect information. They do not guarantee that a service is free from errors or
          unauthorized access. Keep your password private and share only what is needed to arrange a
          meetup.
        </p>
      </>
    )
  },
  {
    id: 'retention-and-choices',
    title: 'Retention and your choices',
    content: (
      <>
        <p>
          Account, profile, meetup, chat and ID records remain stored until removed by the Local
          Buddies team; the current app has no automatic retention schedule or self-service account
          deletion feature. Signing out or canceling a meetup does not erase those records.
        </p>
        <p>
          You can edit supported profile fields and choose not to submit optional details or a local
          guide application. For access, correction, deletion or withdrawal of consent, contact the
          Local Buddies team. Some information is necessary to run an account or a meetup, so
          withdrawing it may prevent those features from working. Requests should be assessed under
          the applicable privacy requirements; this policy does not waive your rights.
        </p>
      </>
    )
  },
  {
    id: 'updates-and-contact',
    title: 'Updates and privacy questions',
    content: (
      <p>
        Check the date at the top for revisions. New purposes or sharing arrangements need an
        updated explanation and appropriate notice and consent before they are introduced. For
        privacy questions, contact the Local Buddies team.
      </p>
    )
  }
]

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy Policy"
      introduction="What Local Buddies handles, why it is used and who can access it."
      sections={sections}
      relatedHref="/terms"
      relatedLabel="Read the Terms of Service"
    />
  )
}
