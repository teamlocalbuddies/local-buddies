import { Text } from '@react-email/components'

// The meetup details in meetup emails, as "Label: value" lines. Values are already formatted
// (e.g. with formatMeetupTime), so templates stay simple.
export function MeetupDetails({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <>
      {rows.map((row) => (
        <Text key={row.label} className="m-0 text-base leading-6">
          <span className="font-semibold">{row.label}:</span> {row.value}
        </Text>
      ))}
    </>
  )
}
