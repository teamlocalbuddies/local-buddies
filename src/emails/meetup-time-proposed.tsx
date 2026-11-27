import { Text } from '@react-email/components'

import { EmailLayout } from '@/emails/_components/email-layout'
import { MeetupDetails } from '@/emails/_components/meetup-details'

type MeetupTimeProposedProps = {
  name: string
  proposerName: string
  when: string
  meetingPoint: string
  language: string
  url: string
}

// To the other person when someone proposes a time and place (proposeMeetupTimeAction).
// Preview it with `npm run email:dev`.
export default function MeetupTimeProposed({
  name,
  proposerName,
  when,
  meetingPoint,
  language,
  url
}: MeetupTimeProposedProps) {
  return (
    <EmailLayout
      preview={`${proposerName} proposed a time to meet`}
      heading={`${proposerName} proposed a time to meet`}
      buttonLabel="Accept or suggest another time"
      url={url}
      footnote="You received this email because you use Local Buddies to meet people."
    >
      <Text className="m-0 mb-2 text-base leading-6">Hi {name},</Text>
      <MeetupDetails
        rows={[
          { label: 'When', value: when },
          { label: 'Meeting point', value: meetingPoint },
          { label: 'Practicing', value: language }
        ]}
      />
    </EmailLayout>
  )
}

// Sample data used by the preview server (`npm run email:dev`).
MeetupTimeProposed.PreviewProps = {
  name: 'Yuki',
  proposerName: 'Emma',
  when: 'Sat, Nov 14, 2026, 3:00 PM (Vancouver time)',
  meetingPoint: 'Café Medina, 780 Richards St',
  language: 'English',
  url: 'http://localhost:3000/traveler/meetups/example'
} satisfies MeetupTimeProposedProps
