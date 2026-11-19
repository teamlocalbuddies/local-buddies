import { Star } from 'lucide-react'

// Past meetups lists: "Review given" (the user reviewed the other person) and "Review received"
// (the other person reviewed the user).
export function ReviewChips({ given, received }: { given: boolean; received: boolean }) {
  return (
    <>
      {given ? <ReviewChip label="Review given" /> : null}
      {received ? <ReviewChip label="Review received" /> : null}
    </>
  )
}

function ReviewChip({ label }: { label: string }) {
  return (
    <span className="flex shrink-0 items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-medium">
      <Star aria-hidden className="size-3 fill-game-gold text-game-gold" />
      {label}
    </span>
  )
}
