import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { Button } from '@/components/ui/button'

type PaginationProps = {
  page: number
  totalPages: number
  /** The URL of a page, e.g. (2) => '/traveler/discover?page=2'. */
  getHref: (page: number) => string
}

// "Previous · Page 2 of 5 · Next" links. Plain links (no client JS), so each page has its own URL.
// Shows nothing when there's only one page.
export function Pagination({ page, totalPages, getHref }: PaginationProps) {
  if (totalPages <= 1) return null

  return (
    <nav aria-label="Pages" className="flex items-center justify-between gap-3">
      <PageLink href={page > 1 ? getHref(page - 1) : null} direction="previous" />
      <p className="text-sm font-semibold text-muted-foreground" aria-current="page">
        Page {page} of {totalPages}
      </p>
      <PageLink href={page < totalPages ? getHref(page + 1) : null} direction="next" />
    </nav>
  )
}

function PageLink({ href, direction }: { href: string | null; direction: 'previous' | 'next' }) {
  const content =
    direction === 'previous' ? (
      <>
        <ChevronLeft />
        Previous
      </>
    ) : (
      <>
        Next
        <ChevronRight />
      </>
    )

  // On the first/last page the button stays visible but disabled, so the layout doesn't jump.
  if (!href) {
    return (
      <Button variant="outline" size="lg" disabled>
        {content}
      </Button>
    )
  }

  return (
    <Button variant="outline" size="lg" asChild>
      <Link href={href}>{content}</Link>
    </Button>
  )
}
