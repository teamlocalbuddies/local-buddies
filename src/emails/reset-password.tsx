import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Section,
  Tailwind,
  Text
} from '@react-email/components'

type ResetPasswordEmailProps = {
  name: string
  url: string
}

// Sent by Better Auth when someone asks for a password reset on /forgot-password.
// Preview it with `npm run email:dev`.
export default function ResetPasswordEmail({ name, url }: ResetPasswordEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Reset your Local Buddies password</Preview>
      <Tailwind>
        <Body className="bg-white font-sans text-neutral-900">
          <Container className="mx-auto max-w-md px-6 py-10">
            <Heading className="text-2xl font-semibold">Reset your password</Heading>
            <Text className="text-base leading-6">
              Hi {name}, we received a request to reset the password for your Local Buddies account.
            </Text>
            <Section className="my-6">
              <Button
                href={url}
                className="rounded-md bg-neutral-900 px-5 py-3 text-sm font-medium text-white"
              >
                Choose a new password
              </Button>
            </Section>
            <Text className="text-sm leading-5 text-neutral-500">
              Or copy this link into your browser:{' '}
              <Link href={url} className="break-all text-neutral-700 underline">
                {url}
              </Link>
            </Text>
            <Text className="text-sm leading-5 text-neutral-500">
              This link expires in 1 hour. If you didn&apos;t ask to reset your password, you can
              ignore this email — your password won&apos;t change.
            </Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}

// Sample data used by the preview server (`npm run email:dev`).
ResetPasswordEmail.PreviewProps = {
  name: 'Alex',
  url: 'http://localhost:3000/api/auth/reset-password/example?callbackURL=%2Freset-password'
} satisfies ResetPasswordEmailProps
