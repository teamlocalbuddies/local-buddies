import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About us · Local Buddies',
  description:
    'Local Buddies connects travelers with local residents through cultural experiences and language exchange.'
}

// Public page: it lives in the (public) group, so its URL is just /about.
// Simple layout for now — the frontend team will style it later.
export default function AboutPage() {
  return (
    <article className="grid max-w-2xl gap-4">
      <h1 className="text-2xl font-bold">About Local Buddies</h1>
      <p className="text-base">
        Local Buddies is a web-based platform designed to connect travelers with local residents
        through meaningful cultural experiences and language exchange.
      </p>
      <p className="text-base">
        Traveling to an unfamiliar destination can make it difficult to establish genuine
        connections with local communities, particularly when language barriers and limited
        knowledge of the destination are involved. Similarly, local residents interested in
        practicing a second language and meeting people from different cultural backgrounds may lack
        accessible opportunities to engage with international visitors.
      </p>
      <p className="text-base">
        Local Buddies aims to bridge this gap by providing a space where travelers can discover
        local residents based on their destination, language preferences, and personal interests,
        initiate conversations, and arrange in-person meetups.
      </p>
      <p className="text-base">
        The platform focuses on facilitating real-world interactions rather than functioning as a
        traditional social network. Its purpose is not to encourage continuous online engagement
        through content feeds or follower systems, but to help users connect with compatible
        individuals and share cultural and linguistic experiences.
      </p>
      <p className="text-base">
        Through a user-friendly, mobile-first experience, Local Buddies seeks to make cultural
        exchange more accessible, encourage meaningful interactions between travelers and local
        communities, and support language learning through authentic conversations.
      </p>
    </article>
  )
}
