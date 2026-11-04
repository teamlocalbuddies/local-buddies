import { Text } from '@react-email/components'

import { EmailLayout } from '@/emails/_components/email-layout'

type VerifyEmailProps = {
  name: string
  url: string
}

// Sent by Better Auth after sign up (and when an unverified user tries to log in).
// Preview it with `npm run email:dev`.
export default function VerifyEmail({ name, url }: VerifyEmailProps) {
  return (
    <EmailLayout
      preview="Confirm your email to start using Local Buddies"
      heading="Confirm your email"
      buttonLabel="Verify email"
      url={url}
      footnote="If you didn't create a Local Buddies account, you can ignore this email."
    >
      <Text className="m-0 text-base leading-6">Hi {name},</Text>
      <Text className="m-0 text-base leading-6">
        Thanks for signing up! Please confirm your email address to finish creating your account.
      </Text>
    </EmailLayout>
  )
}

// Sample data used by the preview server (`npm run email:dev`).
VerifyEmail.PreviewProps = {
  name: 'Alex',
  url: 'http://localhost:3000/api/auth/verify-email?token=example&callbackURL=%2Fverify-email'
} satisfies VerifyEmailProps
