import { ModeNav } from '@/components/layout/mode-nav'
import { requireLocalGuide } from '@/lib/session'

const LOCAL_LINKS = [
  { href: '/local/requests', label: 'Requests' },
  { href: '/local/meetups', label: 'My meetups' },
  { href: '/local/profile', label: 'Profile' }
]

// Local mode is only for approved local guides; others are sent to ID verification.
// Layouts don't re-run on every client-side navigation, so every /local page also calls
// requireLocalGuide() itself.
// TODO: bottom tab bar (frontend team). ModeNav is a temporary placeholder.
export default async function LocalLayout({ children }: LayoutProps<'/local'>) {
  await requireLocalGuide()

  return (
    <>
      <ModeNav links={LOCAL_LINKS} switchTo="traveler" />
      <div className="mx-auto grid w-full max-w-2xl gap-6 px-4 py-6">{children}</div>
    </>
  )
}
