import { requireLocalGuide } from '@/lib/session'

// Local mode is only for approved local guides; others are sent to ID verification.
// Layouts don't re-run on every client-side navigation, so every /local page also calls
// requireLocalGuide() itself.
export default async function LocalLayout({ children }: LayoutProps<'/local'>) {
  await requireLocalGuide()

  return children
}
