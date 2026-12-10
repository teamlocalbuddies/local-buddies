'use client'

import { useEffect, useState } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'

import { MaskedHeading } from '@/components/landing/masked-heading'
import { Button } from '@/components/ui/button'
import { useShowOnce } from '@/hooks/use-show-once'

const LINES = ['Go travel.', 'Meet people.', 'Experience something new.']
const FIRST_LINE_AT_MS = 300
const LINE_INTERVAL_MS = 1400
const LINE_DURATION_S = 1.6
const WORD_STAGGER_S = 0.25
const LAST_LINE_DONE_MS =
  FIRST_LINE_AT_MS +
  (LINES.length - 1) * LINE_INTERVAL_MS +
  (LINE_DURATION_S + 2 * WORD_STAGGER_S) * 1000
const DOOR_OPENS_AT_MS = LAST_LINE_DONE_MS + 500
const DOOR_DURATION_S = 1.4
const TEXT_PHOTO = 'https://picsum.photos/id/1015/1600/900'

type Phase = 'text' | 'door'

function openingPath(progress: number) {
  const tip = progress * 170
  const half = progress * 150
  const left = 50 - half
  const right = 50 + half
  return `M${left} -10 C${left} ${tip * 0.55} 50 ${tip * 0.75} 50 ${tip} C50 ${tip * 0.75} ${right} ${tip * 0.55} ${right} -10 Z`
}

export function LandingIntro() {
  const { open, close } = useShowOnce('landing-intro', 'session')
  const reducedMotion = useReducedMotion()
  const [phase, setPhase] = useState<Phase>('text')
  const [shownLines, setShownLines] = useState(0)
  const progress = useMotionValue(0)
  const opening = useTransform(progress, openingPath)
  const curtain = useTransform(opening, (hole) => `M0 0 H100 V100 H0 Z ${hole}`)

  useEffect(() => {
    if (!open) return
    const lineTimers = LINES.map((_, index) =>
      setTimeout(() => setShownLines(index + 1), FIRST_LINE_AT_MS + index * LINE_INTERVAL_MS)
    )
    const doorTimer = setTimeout(() => setPhase('door'), DOOR_OPENS_AT_MS)
    return () => {
      lineTimers.forEach(clearTimeout)
      clearTimeout(doorTimer)
    }
  }, [open])

  useEffect(() => {
    if (phase !== 'door') return
    const controls = animate(progress, 1, {
      duration: DOOR_DURATION_S,
      ease: [0.65, 0, 0.35, 1],
      onComplete: close
    })
    return () => controls.stop()
  }, [phase, progress, close])

  if (!open || reducedMotion) return null

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" aria-live="polite">
      <svg
        className="absolute inset-0 size-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <motion.path d={curtain} fillRule="evenodd" className="fill-primary" />
        {phase === 'door' && (
          <>
            <motion.path
              d={opening}
              fill="none"
              vectorEffect="non-scaling-stroke"
              strokeWidth={14}
              className="stroke-cta"
            />
            <motion.path
              d={opening}
              fill="none"
              vectorEffect="non-scaling-stroke"
              strokeWidth={5}
              className="stroke-primary-soft"
            />
          </>
        )}
      </svg>

      <motion.div
        className="absolute inset-0 flex items-center justify-center px-4"
        animate={{ opacity: phase === 'door' ? 0 : 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="w-full max-w-3xl text-primary-foreground">
          {LINES.map((line, index) => (
            <MaskedHeading
              key={line}
              tag="p"
              text={line}
              src={TEXT_PHOTO}
              trigger="mount"
              reveal={index < shownLines ? 'rise' : 'none'}
              duration={LINE_DURATION_S}
              stagger={WORD_STAGGER_S}
              textScale={0.09}
              weight={800}
              className={index < shownLines ? undefined : 'invisible'}
            />
          ))}
        </div>
      </motion.div>

      {phase !== 'door' && (
        <Button
          variant="ghost"
          size="sm"
          onClick={close}
          className="absolute top-4 right-4 text-primary-foreground"
        >
          Skip
        </Button>
      )}
    </div>
  )
}
