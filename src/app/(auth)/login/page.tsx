import type { Metadata } from 'next'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { LoginForm } from '@/components/auth/login-form'

export const metadata: Metadata = { title: 'Log in · Local Buddies' }

export default async function LoginPage({ searchParams }: PageProps<'/login'>) {
  // ?reset=1 is added by resetPasswordAction after a successful password reset.
  const { reset } = await searchParams

  return (
    <Card>
      <CardHeader>
        <CardTitle>Log in</CardTitle>
        <CardDescription>Welcome back to Local Buddies.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {reset ? (
          <p role="status" className="rounded-md bg-muted px-3 py-2 text-sm">
            Your password was updated. Log in with your new password.
          </p>
        ) : null}
        <LoginForm />
        <p className="text-center text-sm text-muted-foreground">
          New here?{' '}
          <Link href="/signup" className="text-foreground underline underline-offset-4">
            Create an account
          </Link>
        </p>
        <div className="grid gap-1 text-center text-sm text-muted-foreground">
          <Link href="/forgot-password" className="underline underline-offset-4">
            Forgot your password?
          </Link>
          <Link href="/verify-email" className="underline underline-offset-4">
            Didn&apos;t get the verification email?
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
