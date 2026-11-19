'use client'

import { useActionState, useState } from 'react'
import { Star } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { REVIEW_COMMENT_MAX_LENGTH } from '@/lib/validations/review'
import type { ReviewFormState } from '@/server/actions/reviews'

type ReviewFormProps = {
  // createReviewAction with the meetup id already bound (done in the Server Component).
  action: (prev: ReviewFormState, formData: FormData) => Promise<ReviewFormState>
  otherName: string
}

// T-19 / L-19 Write a review: 1–5 stars and an optional comment. Very simple for now.
export function ReviewForm({ action, otherName }: ReviewFormProps) {
  const [state, formAction, pending] = useActionState(action, {})
  // Controlled so the stars and the character count keep up while typing, and survive errors.
  const [rating, setRating] = useState(Number(state.values?.rating) || 0)
  const [comment, setComment] = useState(state.values?.comment ?? '')

  return (
    <form action={formAction} className="grid gap-4" noValidate>
      <fieldset className="grid gap-2">
        <legend className="mb-2 text-sm font-semibold">
          How was your meetup with {otherName}?
        </legend>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <label key={value} className="cursor-pointer">
              {/* Real radio inputs: keyboard and screen readers work, and the form sends it. */}
              <input
                type="radio"
                name="rating"
                value={value}
                checked={rating === value}
                onChange={() => setRating(value)}
                aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                className="peer sr-only"
              />
              <Star
                aria-hidden
                className={cn(
                  'size-9 rounded peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50',
                  value <= rating ? 'fill-game-gold text-game-gold' : 'text-muted-foreground'
                )}
              />
            </label>
          ))}
        </div>
        <FieldError errors={state.fieldErrors?.rating} />
      </fieldset>

      <div className="grid gap-1.5">
        <Label htmlFor="comment">Comment (optional)</Label>
        <Textarea
          id="comment"
          name="comment"
          rows={5}
          maxLength={REVIEW_COMMENT_MAX_LENGTH}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          placeholder={`What was it like to meet ${otherName}?`}
        />
        <p className="text-xs font-medium text-muted-foreground">
          {comment.length}/{REVIEW_COMMENT_MAX_LENGTH}
        </p>
        <FieldError errors={state.fieldErrors?.comment} />
      </div>

      {state.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}

      <Button type="submit" variant="cta" size="xl" isLoading={pending}>
        Send review
      </Button>
    </form>
  )
}

function FieldError({ errors }: { errors?: string[] }) {
  return errors?.length ? <p className="text-sm text-destructive">{errors[0]}</p> : null
}
