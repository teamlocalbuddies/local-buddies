'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

type KoshyProps = {
  delay?: number
  bubbleDelay?: number
  withBubble?: boolean
  className?: string
}

const WAVE_ANGLES = [0, 80, 62, 82, 64, 78, 0]
const WAVE_TIMES = [0, 0.18, 0.32, 0.47, 0.62, 0.76, 1]
const WAVE_DURATION_S = 1.9
const WAVE_REST_S = 3.6
const BACK_PARTS = ['face_smile', 'hair', 'right_arm']
const PART_CLASS =
  'pointer-events-none absolute top-0 left-0 h-auto w-[134.33%] max-w-none select-none'

export function Koshy({ delay = 0, bubbleDelay, withBubble = false, className }: KoshyProps) {
  const reducedMotion = useReducedMotion()

  return (
    <div className={cn('flex items-end gap-2', className)}>
      {withBubble && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: bubbleDelay ?? delay + 0.6 }}
          className="-mr-5 mb-4 origin-bottom-right"
        >
          <Link
            href="/about"
            className="block rounded-2xl bg-card p-3 text-sm text-card-foreground shadow-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            What&apos;s Local Buddies?
          </Link>
        </motion.div>
      )}
      <motion.div
        initial={{ y: '110%' }}
        animate={{
          y: ['110%', '-18%', '4%', '0%'],
          scaleX: [0.9, 0.92, 1.08, 1],
          scaleY: [1.12, 1.1, 0.9, 1]
        }}
        transition={{ delay, duration: 0.4, times: [0, 0.5, 0.8, 1], ease: 'easeOut' }}
        className="relative aspect-536/566 w-27 origin-bottom overflow-hidden"
        role="img"
        aria-label="Koshy"
      >
        {BACK_PARTS.map((part) => (
          <Image
            key={part}
            src={`/illustrations/koshy_${part}.png`}
            width={720}
            height={720}
            alt=""
            className={PART_CLASS}
          />
        ))}
        <motion.img
          src="/illustrations/koshy_left_arm.png"
          alt=""
          animate={reducedMotion ? undefined : { rotate: WAVE_ANGLES }}
          transition={{
            delay: delay + 0.8,
            duration: WAVE_DURATION_S,
            times: WAVE_TIMES,
            ease: 'easeInOut',
            repeat: Infinity,
            repeatDelay: WAVE_REST_S
          }}
          className={cn(PART_CLASS, 'origin-[46.5%_54.9%]')}
        />
        <Image
          src="/illustrations/koshy_body.png"
          width={720}
          height={720}
          alt=""
          className={PART_CLASS}
        />
      </motion.div>
    </div>
  )
}
