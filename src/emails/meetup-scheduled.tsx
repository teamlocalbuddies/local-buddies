import { Text } from '@react-email/components'

import { EmailLayout } from '@/emails/_components/email-layout'
import { MeetupDetails } from '@/emails/_components/meetup-details'

type MeetupScheduledProps = {
  name: string
  otherName: string
  when: string
  meetingPoint: string
  city: string
  language: string
  url: string
}

// To both people when a proposed time is accepted (acceptMeetupTimeAction).
// Preview it with `npm run email:dev`.
export default function MeetupScheduled({
  name,
  otherName,
  when,
  meetingPoint,
  city,
  language,
  url
}: MeetupScheduledProps) {
  return (
    <EmailLayout
      preview={`Your meetup with ${otherName} is scheduled`}
      heading={`Your meetup with ${otherName} is scheduled`}
      buttonLabel="See the meetup"
      url={url}
      footnote="You received this email because you use Local Buddies to meet people."
    >
      <Text className="m-0 mb-2 text-base leading-6">Hi {name}, it&apos;s a date!</Text>
      <MeetupDetails
        rows={[
          { label: 'When', value: when },
          { label: 'Meeting point', value: meetingPoint },
          { label: 'City', value: city },
          { label: 'Practicing', value: language }
        ]}
      />
    </EmailLayout>
  )
}

// Sample data used by the preview server (`npm run email:dev`).
MeetupScheduled.PreviewProps = {
  name: 'Yuki',
  otherName: 'Emma',
  when: 'Sat, Nov 14, 2026, 3:00 PM (Vancouver time)',
  meetingPoint: 'Café Medina, 780 Richards St',
  city: 'Vancouver',
  language: 'English',
  url: 'http://localhost:3000/traveler/meetups/example'
} satisfies MeetupScheduledProps
