'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { Check } from 'lucide-react'

export function SavedToast({ message }: { message: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false)
      router.replace(pathname, { scroll: false })
    }, 3000)
    return () => clearTimeout(timer)
  }, [router, pathname])

  if (!visible) return null

  return (
    <p
      role="status"
      className="fixed top-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl bg-foreground px-4 py-3 text-base font-semibold whitespace-nowrap text-primary-foreground shadow-lg"
    >
      <Check aria-hidden className="size-4.5 text-status-success" />
      {message}
    </p>
  )
}
