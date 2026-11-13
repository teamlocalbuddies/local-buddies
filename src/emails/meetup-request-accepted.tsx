import { Text } from '@react-email/components'

import { EmailLayout } from '@/emails/_components/email-layout'

type MeetupRequestAcceptedProps = {
  name: string
  localGuideName: string
  url: string
}

// To the traveler when the local guide accepts their request (acceptMeetupAction).
// Preview it with `npm run email:dev`.
export default function MeetupRequestAccepted({
  name,
  localGuideName,
  url
}: MeetupRequestAcceptedProps) {
  return (
    <EmailLayout
      preview={`${localGuideName} accepted your request`}
      heading={`${localGuideName} accepted your request`}
      buttonLabel="Open the chat"
      url={url}
      footnote="You received this email because you use Local Buddies to meet people."
    >
      <Text className="m-0 text-base leading-6">Hi {name},</Text>
      <Text className="m-0 text-base leading-6">
        Good news! Chat with {localGuideName} to agree on a time and a place to meet.
      </Text>
    </EmailLayout>
  )
}

// Sample data used by the preview server (`npm run email:dev`).
MeetupRequestAccepted.PreviewProps = {
  name: 'Yuki',
  localGuideName: 'Emma',
  url: 'http://localhost:3000/traveler/meetups/example'
} satisfies MeetupRequestAcceptedProps
