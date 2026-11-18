import { Text } from '@react-email/components'

import { EmailLayout } from '@/emails/_components/email-layout'

type MeetupRequestDeclinedProps = {
  name: string
  localGuideName: string
  note?: string
  url: string
}

// To the traveler when the local guide declines their request (declineMeetupAction).
// Preview it with `npm run email:dev`.
export default function MeetupRequestDeclined({
  name,
  localGuideName,
  note,
  url
}: MeetupRequestDeclinedProps) {
  return (
    <EmailLayout
      preview={`${localGuideName} can't meet this time`}
      heading={`${localGuideName} can't meet this time`}
      buttonLabel="Find other local guides"
      url={url}
      footnote="You received this email because you use Local Buddies to meet people."
    >
      <Text className="m-0 text-base leading-6">Hi {name},</Text>
      <Text className="m-0 text-base leading-6">
        {localGuideName} can&apos;t meet you this time. There are other local guides who would love
        to meet you!
      </Text>
      {note ? (
        <Text className="m-0 text-base leading-6">
          {localGuideName}&apos;s note: &quot;{note}&quot;
        </Text>
      ) : null}
    </EmailLayout>
  )
}

// Sample data used by the preview server (`npm run email:dev`).
MeetupRequestDeclined.PreviewProps = {
  name: 'Yuki',
  localGuideName: 'Priya',
  note: 'Busy that day',
  url: 'http://localhost:3000/traveler/discover'
} satisfies MeetupRequestDeclinedProps
