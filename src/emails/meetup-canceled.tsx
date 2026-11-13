import { Text } from '@react-email/components'

import { EmailLayout } from '@/emails/_components/email-layout'

type MeetupCanceledProps = {
  name: string
  cancelerName: string
  url: string
}

// To the other person when someone cancels a request or a meetup (cancelMeetupAction).
// Preview it with `npm run email:dev`.
export default function MeetupCanceled({ name, cancelerName, url }: MeetupCanceledProps) {
  return (
    <EmailLayout
      preview={`${cancelerName} canceled your meetup`}
      heading={`${cancelerName} canceled your meetup`}
      buttonLabel="See the meetup"
      url={url}
      footnote="You received this email because you use Local Buddies to meet people."
    >
      <Text className="m-0 text-base leading-6">Hi {name},</Text>
      <Text className="m-0 text-base leading-6">
        {cancelerName} canceled your meetup, so it won&apos;t happen.
      </Text>
    </EmailLayout>
  )
}

// Sample data used by the preview server (`npm run email:dev`).
MeetupCanceled.PreviewProps = {
  name: 'Emma',
  cancelerName: 'Yuki',
  url: 'http://localhost:3000/local/meetups/example'
} satisfies MeetupCanceledProps
