import type { ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export type LegalSection = {
  id: string
  title: string
  content: ReactNode
}

export function LegalDocument({
  title,
  introduction,
  sections,
  relatedHref,
  relatedLabel
}: {
  title: string
  introduction: string
  sections: LegalSection[]
  relatedHref: string
  relatedLabel: string
}) {
  return (
    <article className="mx-auto grid w-full max-w-3xl gap-8 px-4 pt-8 pb-12">
      <header className="grid gap-3">
        <Link
          href="/"
          className="flex w-fit items-center gap-1.5 rounded text-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to Local Buddies
        </Link>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-base text-secondary-text">{introduction}</p>
        <p className="text-sm text-secondary-text">
          Last updated <time dateTime="2026-12-03">December 3, 2026</time>
        </p>
      </header>

      <nav aria-label={`${title} contents`} className="grid gap-3 rounded-2xl border bg-card p-4">
        <h2 className="text-xl font-bold">On this page</h2>
        <ol className="grid gap-2 sm:grid-cols-2">
          {sections.map(({ id, title: sectionTitle }, index) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="rounded text-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {index + 1}. {sectionTitle}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {sections.map(({ id, title: sectionTitle, content }, index) => (
        <section key={id} id={id} className="scroll-mt-6">
          <h2 className="mb-3 text-xl font-bold">
            {index + 1}. {sectionTitle}
          </h2>
          <div className="grid gap-3 text-base text-secondary-text">{content}</div>
        </section>
      ))}

      <footer className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t pt-5 text-sm font-semibold text-primary">
        <Link
          href={relatedHref}
          className="rounded hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {relatedLabel}
        </Link>
        <Link
          href="/about"
          className="rounded hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          About Local Buddies
        </Link>
        <Link
          href="/signup"
          className="rounded hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Back to sign up
        </Link>
      </footer>
    </article>
  )
}
