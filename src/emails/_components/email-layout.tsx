import {
  Body,
  Button,
  Container,
  Head,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Tailwind,
  Text
} from '@react-email/components'

const baseUrl = process.env.BETTER_AUTH_URL ?? 'http://localhost:3000'

type EmailLayoutProps = {
  preview: string
  heading: string
  buttonLabel: string
  url: string
  footnote: string
  children: React.ReactNode
}

export function EmailLayout({
  preview,
  heading,
  buttonLabel,
  url,
  footnote,
  children
}: EmailLayoutProps) {
  return (
    <Html>
      <Head />
      <Preview>{preview}</Preview>
      <Tailwind>
        <Body className="bg-white font-sans text-slate-800">
          <Container className="mx-auto max-w-md px-4 py-6">
            <Section className="rounded-2xl border border-solid border-slate-200 bg-slate-50 p-6">
              <Section className="text-center">
                <Img
                  src={`${baseUrl}/illustrations/koshy_icon_72.png`}
                  alt=""
                  width="36"
                  height="36"
                  className="inline-block align-middle"
                />
                <span className="ml-2 align-middle text-xl leading-7 font-bold text-sky-900">
                  Local Buddies
                </span>
              </Section>
              <Text className="mt-4 mb-0 text-center text-2xl leading-8 font-bold">{heading}</Text>
              <Section className="mt-4 text-base leading-6 text-slate-600">{children}</Section>
              <Button
                href={url}
                className="mt-4 box-border block w-full rounded-xl bg-amber-400 px-5 py-3.5 text-center text-base leading-6 font-bold text-amber-950"
              >
                {buttonLabel}
              </Button>
              <Text className="mt-4 mb-0 text-xs leading-4 font-medium text-slate-400">
                Button not working? Open this link:
              </Text>
              <Link
                href={url}
                className="mt-1 block text-xs leading-4 font-medium break-all text-sky-600 underline"
              >
                {url}
              </Link>
              <Hr className="my-4 border-slate-200" />
              <Text className="m-0 text-center text-xs leading-4 font-medium text-slate-400">
                {footnote}
              </Text>
              <Text className="mt-4 mb-0 text-center text-xs leading-4 font-medium text-slate-400">
                © {new Date().getFullYear()} Local Buddies
              </Text>
            </Section>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  )
}
