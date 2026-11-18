import { BottomTabBar, type TabItem } from '@/components/layout/bottom-tab-bar'

const LOCAL_TABS: TabItem[] = [
  { href: '/local/requests', label: 'Requests', icon: 'inbox' },
  { href: '/local/meetups', label: 'Meetups', icon: 'calendar' },
  { href: '/local/profile', label: 'Profile', icon: 'user' }
]

export default function LocalTabsLayout({ children }: LayoutProps<'/local'>) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="mx-auto grid w-full max-w-2xl flex-1 content-start gap-6 px-4 pt-4 pb-6">
        {children}
      </div>
      <BottomTabBar label="Local" items={LOCAL_TABS} />
    </div>
  )
}
