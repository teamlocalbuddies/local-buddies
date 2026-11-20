import type { Metadata } from 'next'

import { LegalDocument, type LegalSection } from '@/components/legal/legal-document'

export const metadata: Metadata = {
  title: 'Privacy Policy · Local Buddies',
  description:
    'How the Local Buddies class project handles account, profile and meetup information.'
}

const sections: LegalSection[] = [
  {
    id: 'scope',
    title: 'Who this draft is for',
    content: (
      <p>
        This draft describes the current Local Buddies (Koshy) class project. It covers account
        creation, profiles, local guide applications, meetup planning and messages. The team has not
        yet designated a public operator or privacy contact. Those details and the final data
        handling arrangements must be confirmed before a public launch.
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
          nationality, date of birth, bio, native and learning languages, and a selected city when
          applicable.
        </li>
        <li>
          <strong className="font-semibold text-foreground">Meetups:</strong> the people involved,
          city, practice language, availability dates, proposed and agreed times and meeting points,
          messages, status changes and completion confirmations.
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
        investigation of misuse. Selling personal information or advertising based on it is not part
        of this project.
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
          display name, bio, city, languages and completed meetup count. Do not put private contact
          or identity details in a public-facing profile. Email addresses, full birth dates and ID
          application details are not included in the app’s public profile queries.
        </p>
        <p>
          Meetup details and chats are available to the participating traveler and local guide.
          Authorized administrators can review identity applications and manage accounts. Project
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
        through the intended application form, never through a meetup chat. For classroom testing,
        use fictional identity details. Before accepting real ID data, the team needs to confirm the
        review purpose, access controls and retention and deletion procedure.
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
          Optional onboarding interests, areas, photo and avatar choices currently stay only in the
          setup interface and are not saved to your profile. This draft must be updated if those
          features begin retaining information. The application currently has no advertising or
          analytics tracker integration.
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
          Personal information is stored in the project’s database. Hosted deployments use providers
          for hosting, database storage and transactional email; the project setup includes Neon for
          database hosting and Resend for email. Those providers process the information needed to
          deliver their services. Hosting and technical logs may include request and device
          information. Processing locations and final provider arrangements still need confirmation
          before public launch.
        </p>
        <p>
          Password hashing, server-side permission checks and restricted administrative routes help
          protect information. They do not guarantee that an experimental service is free from
          errors or unauthorized access. Keep your password private and share only what is needed to
          arrange a meetup.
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
          Account, profile, meetup, chat and ID records remain stored until removed by the project
          team; the current app has no automatic retention schedule or self-service account deletion
          feature. Signing out or canceling a meetup does not erase those records. Specific
          retention periods, backup handling and deletion procedures must be defined before launch.
        </p>
        <p>
          You can edit supported profile fields and choose not to submit optional details or a local
          guide application. For access, correction, deletion or withdrawal of consent, contact the
          team through the existing course communication channel during class testing. Some
          information is necessary to run an account or a meetup, so withdrawing it may prevent
          those features from working. Requests should be assessed under the applicable privacy
          requirements; this draft does not waive your rights.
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
        updated explanation and appropriate notice and consent before they are introduced. A public
        privacy contact is not yet defined. The team must publish one before public launch; during
        class testing, raise privacy concerns with the project team through the course communication
        channel.
      </p>
    )
  }
]

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy Policy"
      introduction="What the current Local Buddies (Koshy) project handles, why it is used and who can access it."
      sections={sections}
      relatedHref="/terms"
      relatedLabel="Read the Terms of Service"
    />
  )
}
