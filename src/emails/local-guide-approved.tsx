import { Text } from '@react-email/components'

import { EmailLayout } from '@/emails/_components/email-layout'

type LocalGuideApprovedProps = {
  name: string
  url: string
}

// Sent when an admin approves a local guide application (approveLocalGuideAction).
// Preview it with `npm run email:dev`.
export default function LocalGuideApproved({ name, url }: LocalGuideApprovedProps) {
  return (
    <EmailLayout
      preview="You are verified! You can now use Local mode"
      heading="You are verified!"
      buttonLabel="Open Local mode"
      url={url}
      footnote="You received this email because you applied to be a local guide on Local Buddies."
    >
      <Text className="m-0 text-base leading-6">Hi {name},</Text>
      <Text className="m-0 text-base leading-6">
        Good news: you are now an approved local guide. Travelers can now find you and send you
        meetup requests.
      </Text>
    </EmailLayout>
  )
}

// Sample data used by the preview server (`npm run email:dev`).
LocalGuideApproved.PreviewProps = {
  name: 'Alex',
  url: 'http://localhost:3000/local/requests'
} satisfies LocalGuideApprovedProps
