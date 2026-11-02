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

type VerifyEmailProps = {
  name: string
  url: string
}

// Sent by Better Auth after sign up (and when an unverified user tries to log in).
// Preview it with `npm run email:dev`.
export default function VerifyEmail({ name, url }: VerifyEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Confirm your email to start using Local Buddies</Preview>
      <Tailwind>
        <Body className="bg-white font-sans text-neutral-900">
          <Container className="mx-auto max-w-md px-6 py-10">
            <Heading className="text-2xl font-semibold">Welcome to Local Buddies, {name}!</Heading>
            <Text className="text-base leading-6">
              Please confirm your email address to finish creating your account.
            </Text>
            <Section className="my-6">
              <Button
                href={url}
                className="rounded-md bg-neutral-900 px-5 py-3 text-sm font-medium text-white"
              >
                Verify my email
              </Button>
            </Section>
            <Text className="text-sm leading-5 text-neutral-500">
              Or copy this link into your browser:{' '}
              <Link href={url} className="break-all text-neutral-700 underline">
                {url}
              </Link>
            </Text>
            <Text className="text-sm leading-5 text-neutral-500">
              This link expires in 1 hour. If you didn&apos;t sign up, you can ignore this email.
            </Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}

// Sample data used by the preview server (`npm run email:dev`).
VerifyEmail.PreviewProps = {
  name: 'Awshaf',
  url: 'http://localhost:3000/api/auth/verify-email?token=example&callbackURL=%2Fverify-email'
} satisfies VerifyEmailProps
