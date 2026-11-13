import { Text } from '@react-email/components'

import { EmailLayout } from '@/emails/_components/email-layout'

type LocalGuideRejectedProps = {
  name: string
  reason: string
  url: string
}

// Sent when an admin rejects a local guide application (rejectLocalGuideAction).
// Preview it with `npm run email:dev`.
export default function LocalGuideRejected({ name, reason, url }: LocalGuideRejectedProps) {
  return (
    <EmailLayout
      preview="Your ID was not approved"
      heading="Your ID was not approved"
      buttonLabel="See details"
      url={url}
      footnote="You received this email because you applied to be a local guide on Local Buddies."
    >
      <Text className="m-0 text-base leading-6">Hi {name},</Text>
      <Text className="m-0 text-base leading-6">
        We checked your ID and couldn&apos;t approve you as a local guide this time. Here&apos;s
        why:
      </Text>
      <Text className="m-0 text-base leading-6 font-semibold">{reason}</Text>
      <Text className="m-0 text-base leading-6">
        You can keep using Local Buddies as a traveler.
      </Text>
    </EmailLayout>
  )
}

// Sample data used by the preview server (`npm run email:dev`).
LocalGuideRejected.PreviewProps = {
  name: 'Alex',
  reason: "The name on your ID doesn't match your account. Contact us to fix it.",
  url: 'http://localhost:3000/onboarding/verify-id'
} satisfies LocalGuideRejectedProps
