import { Text } from '@react-email/components'

import { EmailLayout } from '@/emails/_components/email-layout'
import { MeetupDetails } from '@/emails/_components/meetup-details'

type MeetupRequestedProps = {
  name: string
  travelerName: string
  language: string
  availability: string
  message: string
  url: string
}

// To the local guide when a traveler sends a request (requestMeetupAction).
// Preview it with `npm run email:dev`.
export default function MeetupRequested({
  name,
  travelerName,
  language,
  availability,
  message,
  url
}: MeetupRequestedProps) {
  return (
    <EmailLayout
      preview={`${travelerName} wants to meet you`}
      heading={`${travelerName} wants to meet you`}
      buttonLabel="See the request"
      url={url}
      footnote="You received this email because you use Local Buddies to meet people."
    >
      <Text className="m-0 text-base leading-6">Hi {name},</Text>
      <Text className="m-0 mb-2 text-base leading-6">
        {travelerName} sent you a meetup request. Accept it to start chatting and agree on a time.
      </Text>
      <MeetupDetails
        rows={[
          { label: 'Practicing', value: language },
          { label: 'Available', value: availability }
        ]}
      />
      <Text className="m-0 mt-2 text-base leading-6 italic">&ldquo;{message}&rdquo;</Text>
    </EmailLayout>
  )
}

// Sample data used by the preview server (`npm run email:dev`).
MeetupRequested.PreviewProps = {
  name: 'Emma',
  travelerName: 'Yuki',
  language: 'English',
  availability: 'Nov 14, 2026 – Nov 20, 2026',
  message: "Hi Emma! I'd love to practice English over a coffee in Gastown.",
  url: 'http://localhost:3000/local/requests/example'
} satisfies MeetupRequestedProps
