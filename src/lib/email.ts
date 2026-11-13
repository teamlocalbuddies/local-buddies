import 'server-only'
import type { ReactElement } from 'react'
import nodemailer from 'nodemailer'
import { render, toPlainText } from '@react-email/components'

// Sends emails over SMTP. Which inbox they land in depends only on the env vars:
// - local: Mailpit (http://localhost:8025) from docker-compose.yml
// - production: Resend's SMTP server (see .env.example)
// - no SMTP_HOST in development: the email is printed in the terminal instead
//
// Usage:
//   await sendEmail({ to: user.email, subject: 'Hi', react: <MyEmail name={user.name} /> })
// Email templates live in src/emails/ (preview them with `npm run email:dev`).

type SendEmailInput = {
  to: string
  subject: string
  react: ReactElement
}

const smtpPort = Number(process.env.SMTP_PORT ?? 1025)

const transporter = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: smtpPort,
      secure: smtpPort === 465, // port 465 uses TLS from the start (Resend); 1025/587 don't
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD }
        : undefined
    })
  : null

export async function sendEmail({ to, subject, react }: SendEmailInput) {
  const html = await render(react)
  const text = toPlainText(html)

  if (!transporter) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('SMTP_HOST is not set, so emails cannot be sent')
    }
    console.log(
      `\n📧 Email (not sent: SMTP_HOST is empty)\nTo: ${to}\nSubject: ${subject}\n\n${text}\n`
    )
    return
  }

  await transporter.sendMail({ from: process.env.EMAIL_FROM, to, subject, html, text })
}

/**
 * For emails sent after something was already saved (an admin decision, a meetup update): a
 * failed email shouldn't fail the user's action, so we only log it.
 */
export async function sendEmailSafely(input: SendEmailInput) {
  try {
    await sendEmail(input)
  } catch (error) {
    console.error('Could not send email', error)
  }
}

/** Full link to a page of the app, for buttons in emails (BETTER_AUTH_URL is the public URL). */
export function appUrl(path: string) {
  return `${process.env.BETTER_AUTH_URL ?? 'http://localhost:3000'}${path}`
}
