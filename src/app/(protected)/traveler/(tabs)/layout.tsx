import { BottomTabBar, type TabItem } from '@/components/layout/bottom-tab-bar'

const TRAVELER_TABS: TabItem[] = [
  { href: '/traveler/discover', label: 'Discover', icon: 'compass' },
  { href: '/traveler/meetups', label: 'Meetups', icon: 'calendar' },
  { href: '/traveler/profile', label: 'Profile', icon: 'user' }
]

export default function TravelerTabsLayout({ children }: LayoutProps<'/traveler'>) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto grid w-full max-w-2xl flex-1 content-start gap-6 px-4 pt-4 pb-6">
        {children}
      </div>
      <BottomTabBar label="Traveler" items={TRAVELER_TABS} />
    </div>
  )
}
