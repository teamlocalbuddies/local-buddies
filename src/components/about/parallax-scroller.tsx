'use client'

import { useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'

export function ParallaxScroller({
  image,
  backHref,
  children
}: {
  image: string
  backHref: string
  children: React.ReactNode
}) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const { scrollYProgress } = useScroll({ container: scrollerRef })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', reducedMotion ? '0%' : '-23%'])

  return (
    <div className="relative h-dvh overflow-hidden bg-foreground">
      <motion.div className="absolute inset-x-0 top-0 h-[130%]" style={{ y }} aria-hidden="true">
        <Image src={image} alt="" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-black/35" />
      </motion.div>

      <div
        ref={scrollerRef}
        className="relative h-full snap-y snap-mandatory overflow-y-auto text-white"
      >
        {children}
      </div>

      <Link
        href={backHref}
        aria-label="Back"
        className="absolute top-4 left-4 flex size-10 items-center justify-center rounded-full text-white drop-shadow-lg"
      >
        <ChevronLeft className="size-7" />
      </Link>
    </div>
  )
}
