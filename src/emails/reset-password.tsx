import { Text } from '@react-email/components'

import { EmailLayout } from '@/emails/_components/email-layout'

type ResetPasswordEmailProps = {
  name: string
  url: string
}

// Sent by Better Auth when someone asks for a password reset on /forgot-password.
// Preview it with `npm run email:dev`.
export default function ResetPasswordEmail({ name, url }: ResetPasswordEmailProps) {
  return (
    <EmailLayout
      preview="Reset your Local Buddies password"
      heading="Reset your password"
      buttonLabel="Choose a new password"
      url={url}
      footnote="This link expires in 1 hour. If you didn't ask to reset your password, you can ignore this email — your password won't change."
    >
      <Text className="m-0 text-base leading-6">Hi {name},</Text>
      <Text className="m-0 text-base leading-6">
        We received a request to reset the password for your Local Buddies account.
      </Text>
    </EmailLayout>
  )
}

// Sample data used by the preview server (`npm run email:dev`).
ResetPasswordEmail.PreviewProps = {
  name: 'Alex',
  url: 'http://localhost:3000/api/auth/reset-password/example?callbackURL=%2Freset-password'
} satisfies ResetPasswordEmailProps
