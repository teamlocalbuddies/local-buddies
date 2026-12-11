'use client'

import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'motion/react'

import { cn } from '@/lib/utils'

type KoshyProps = {
  delay?: number
  bubbleDelay?: number
  withBubble?: boolean
  className?: string
}

export function Koshy({ delay = 0, bubbleDelay, withBubble = false, className }: KoshyProps) {
  return (
    <motion.div
      initial={{ y: '110%' }}
      animate={{ y: 0 }}
      transition={{ delay, type: 'spring', stiffness: 160, damping: 16 }}
      className={cn('flex items-end gap-2', className)}
    >
      {withBubble && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: bubbleDelay ?? delay + 0.6 }}
          className="mb-4 origin-bottom-right"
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
        animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
        transition={{ delay: delay + 0.5, duration: 1.4, repeat: Infinity, repeatDelay: 2 }}
        className="origin-bottom"
      >
        <Image src="/illustrations/mascot-placeholder.svg" width={96} height={96} alt="Koshy" />
      </motion.div>
    </motion.div>
  )
}
