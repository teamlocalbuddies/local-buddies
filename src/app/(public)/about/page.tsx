import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { ParallaxScroller } from '@/components/about/parallax-scroller'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'About us · Local Buddies',
  description:
    'Local Buddies connects travelers with local residents through cultural experiences and language exchange.'
}

const TRAVELER_STEPS = [
  'Pick the country and city you are visiting.',
  'Find local guides by the languages they speak and the things they love.',
  'Send a request with the dates of your trip and a first message.',
  'Chat to agree on a time and place, then meet up in person.'
]

const LOCAL_STEPS = [
  'Set your city and verify your ID to become a local guide.',
  'Get requests from travelers who want to visit your city.',
  'Accept the ones you like and chat to plan the meetup.',
  'Show them around and practice the language you are learning.'
]

const FAQS = [
  {
    question: 'Which countries and cities can I use it in?',
    answer: 'Right now, Local Buddies is available in Canada, Brazil, Mexico and Japan.'
  },
  {
    question: 'Is Local Buddies free?',
    answer: 'Yes. Creating an account, sending requests and chatting are all free.'
  },
  {
    question: 'Is it a social network?',
    answer:
      'No. There are no feeds, posts or followers. Everything in the app helps two people meet in real life.'
  },
  {
    question: 'How do I become a local guide?',
    answer:
      'Add your city to your profile and send your ID details. Once our team approves them, you can switch to Local mode.'
  },
  {
    question: 'Is it safe to meet someone?',
    answer:
      'Local guides verify their ID, and you can read reviews from people who met them before. Always meet in a public place.'
  },
  {
    question: 'Which language will we practice?',
    answer:
      'You choose it together when you set the meetup time: any language one of you speaks natively.'
  }
]

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex min-h-dvh snap-start flex-col justify-center gap-6 px-4 py-16">
      <div className="mx-auto grid w-full max-w-xl gap-6">
        <h2 className="text-3xl font-extrabold">{title}</h2>
        {children}
      </div>
    </section>
  )
}

function Steps({ steps }: { steps: string[] }) {
  return (
    <ol className="grid gap-4">
      {steps.map((step, index) => (
        <li key={step} className="flex items-start gap-4">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-sm font-semibold text-primary">
            {index + 1}
          </span>
          <p className="text-base">{step}</p>
        </li>
      ))}
    </ol>
  )
}

export default function AboutPage() {
  return (
    <ParallaxScroller backHref="/" image="/images/landing/about.jpg">
      <Section title="Meet the locals, not just the sights">
        <p className="text-base">
          Local Buddies connects travelers with people who live where they are going. Discover
          locals by city, see their languages and interests, start a conversation and meet up in
          person.
        </p>
      </Section>

      <Section title="Good for both sides">
        <p className="text-base">
          Travelers get a friendly guide and real culture. Locals practice a second language and
          meet people from all over the world.
        </p>
      </Section>

      <Section title="For travelers">
        <p className="text-base">Get in touch with a local guide in 4 easy steps.</p>
        <Steps steps={TRAVELER_STEPS} />
      </Section>

      <Section title="For locals">
        <p className="text-base">Start guiding travelers in 4 easy steps.</p>
        <Steps steps={LOCAL_STEPS} />
      </Section>

      <Section title="Questions">
        <Accordion
          type="single"
          collapsible
          className="**:data-[slot=accordion-item]:border-white/30"
        >
          {FAQS.map((faq) => (
            <AccordionItem key={faq.question} value={faq.question}>
              <AccordionTrigger className="text-base font-semibold">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-sm text-white/80">{faq.answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Section>

      <section className="relative flex min-h-dvh snap-start flex-col items-center justify-center gap-6 px-4 py-16 text-center">
        <h2 className="text-4xl font-extrabold">Let&apos;s dive into Local Buddies</h2>
        <Button
          asChild
          variant="outline"
          size="xl"
          className="border border-white bg-white/40 px-10 text-white shadow-lg backdrop-blur-md hover:bg-white/60 hover:text-white"
        >
          <Link href="/login">
            Let&apos;s start
            <ArrowRight data-icon="inline-end" />
          </Link>
        </Button>
        <footer className="absolute inset-x-0 bottom-6 grid gap-2 text-xs font-medium text-white/80">
          <nav className="flex justify-center gap-4">
            <Link href="/privacy" className="underline-offset-4 hover:underline">
              Privacy Policy
            </Link>
            <Link href="/terms" className="underline-offset-4 hover:underline">
              Terms of Service
            </Link>
          </nav>
          <p>&copy; {new Date().getFullYear()} Local Buddies. All rights reserved.</p>
        </footer>
      </section>
    </ParallaxScroller>
  )
}
