import { requireSession } from '@/lib/session'

// Layout for pages that need a logged-in user. To add a protected page:
//   1. create it inside this (protected) folder, e.g. (protected)/events/page.tsx → /events
//   2. call `await requireSession()` at the top of the page too (layouts are not re-run on
//      every client-side navigation, so the page must check by itself)
//   3. add its path to the `matcher` in src/proxy.ts (fast redirect before rendering)
export default async function ProtectedLayout({ children }: LayoutProps<'/'>) {
  await requireSession()

  return <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</div>
}
