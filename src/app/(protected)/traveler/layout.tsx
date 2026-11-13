import { ModeNav } from '@/components/layout/mode-nav'

const TRAVELER_LINKS = [
  { href: '/traveler/discover', label: 'Discover' },
  { href: '/traveler/meetups', label: 'My meetups' },
  { href: '/traveler/profile', label: 'Profile' }
]

// TODO: bottom tab bar (frontend team). ModeNav is a temporary placeholder.
export default function TravelerLayout({ children }: LayoutProps<'/traveler'>) {
  return (
    <>
      <ModeNav links={TRAVELER_LINKS} switchTo="local" />
      <div className="mx-auto grid w-full max-w-2xl gap-6 px-4 py-6">{children}</div>
    </>
  )
}
