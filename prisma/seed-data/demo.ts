import type { CountryCode } from '../../src/lib/constants/countries'
import type { LanguageCode } from '../../src/lib/constants/languages'
import type { LocalGuideStatus, MeetupStatus } from '../../src/generated/prisma/client'

// Fake users and meetups so the team can click through the app locally.
// Only seeded into a local database (see seed.ts) — never into production.
// Every demo user logs in with DEMO_PASSWORD, e.g. emma@example.com / 123.
// The login page lists these accounts on localhost (src/components/auth/demo-accounts.tsx).

export const DEMO_PASSWORD = '123'

export type DemoUser = {
  name: string
  email: string
  localGuideStatus: LocalGuideStatus
  // Only for REJECTED applications.
  localGuideRejectionReason?: string
  profile: {
    nationalityCode: CountryCode
    bio: string
    dateOfBirth: string
    nativeLanguageCodes: LanguageCode[]
    learningLanguageCodes: LanguageCode[]
    // Name of a location from locations.ts. Required for local guides.
    locationName?: string
  }
}

export const DEMO_USERS = {
  // Local guides
  emma: {
    name: 'Emma Tremblay',
    email: 'emma@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      bio: 'Born and raised in Vancouver. I love hiking, coffee shops and showing visitors the best ramen in town.',
      dateOfBirth: '1995-04-12',
      nativeLanguageCodes: ['en', 'fr'],
      learningLanguageCodes: ['ja'],
      locationName: 'Vancouver'
    }
  },
  lucas: {
    name: 'Lucas Martin',
    email: 'lucas@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      bio: 'Montréal-born, Toronto-based. Board games, street food and long walks by the lake.',
      dateOfBirth: '1992-09-30',
      nativeLanguageCodes: ['fr', 'en'],
      learningLanguageCodes: ['pt', 'es'],
      locationName: 'Toronto'
    }
  },
  priya: {
    name: 'Priya Patel',
    email: 'priya@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      bio: 'Software developer who loves K-dramas and the seawall at sunset.',
      dateOfBirth: '1998-01-21',
      nativeLanguageCodes: ['en', 'hi'],
      learningLanguageCodes: ['ko'],
      locationName: 'Vancouver'
    }
  },
  // Locals waiting for an admin (see /admin/id-reviews)
  noah: {
    name: 'Noah Williams',
    email: 'noah@example.com',
    localGuideStatus: 'PENDING',
    profile: {
      nationalityCode: 'CA',
      bio: 'Barista and amateur historian. I know every coffee shop in Mount Pleasant.',
      dateOfBirth: '1999-07-19',
      nativeLanguageCodes: ['en'],
      learningLanguageCodes: ['es'],
      locationName: 'Vancouver'
    }
  },
  olivia: {
    name: 'Olivia Chen',
    email: 'olivia@example.com',
    localGuideStatus: 'REJECTED',
    localGuideRejectionReason:
      'The name on your ID is incomplete. Send it again with your full legal name.',
    profile: {
      nationalityCode: 'CA',
      bio: '',
      dateOfBirth: '1997-12-02',
      nativeLanguageCodes: ['en', 'zh'],
      learningLanguageCodes: ['fr'],
      locationName: 'Toronto'
    }
  },
  // Travelers
  yuki: {
    name: 'Yuki Tanaka',
    email: 'yuki@example.com',
    localGuideStatus: 'NONE',
    profile: {
      nationalityCode: 'JP',
      bio: 'Studying English in Canada for six months. I play guitar and take too many photos.',
      dateOfBirth: '2000-06-05',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en']
    }
  },
  bruno: {
    name: 'Bruno Silva',
    email: 'bruno@example.com',
    localGuideStatus: 'NONE',
    profile: {
      nationalityCode: 'BR',
      bio: 'Backpacking through Canada. Football, photography and trying every local beer.',
      dateOfBirth: '1996-11-17',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['en', 'fr']
    }
  },
  sofia: {
    name: 'Sofía García',
    email: 'sofia@example.com',
    localGuideStatus: 'NONE',
    profile: {
      nationalityCode: 'MX',
      bio: 'Architect on a working holiday. Ask me about tacos and modern buildings.',
      dateOfBirth: '1994-03-08',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['en']
    }
  }
} satisfies Record<string, DemoUser>

export type DemoUserKey = keyof typeof DEMO_USERS

type DemoMeetup = {
  // Fixed ids, so re-running the seed updates these meetups instead of adding new ones.
  id: string
  traveler: DemoUserKey
  localGuide: DemoUserKey
  locationName: string
  practiceLanguageCode: LanguageCode
  status: MeetupStatus
  // Dates are relative to "today" in the meetup's city, so the demo always has upcoming and past
  // meetups. Negative = in the past.
  invitedDaysAgo: number
  // The days the traveler is available: [first, last].
  availableInDays: [number, number]
  // The agreed time and place (SCHEDULED and COMPLETED). `time` is in the city, e.g. "15:00".
  scheduled?: { inDays: number; time: string; meetingPoint: string }
  // An open time proposal, waiting for the other person.
  proposal?: { by: 'traveler' | 'localGuide'; inDays: number; time: string; meetingPoint: string }
  // Who pressed "We met!" (only for SCHEDULED or COMPLETED meetups).
  travelerMet?: boolean
  localGuideMet?: boolean
  // The first message is the traveler's request message.
  messages: { from: 'traveler' | 'localGuide'; body: string }[]
}

export const DEMO_MEETUPS: DemoMeetup[] = [
  // Emma's requests (/local/requests)
  {
    id: 'demo-meetup-1',
    traveler: 'yuki',
    localGuide: 'emma',
    locationName: 'Vancouver',
    practiceLanguageCode: 'en',
    status: 'PENDING',
    invitedDaysAgo: 1,
    availableInDays: [2, 6],
    messages: [
      {
        from: 'traveler',
        body: "Hi Emma! I'm Yuki from Osaka. I've been studying English for a few months and I'd love to practice speaking with a local. Maybe we could grab a coffee in Gastown and you could tell me your favourite places in Vancouver? I can teach you some Japanese too!"
      }
    ]
  },
  {
    id: 'demo-meetup-2',
    traveler: 'bruno',
    localGuide: 'emma',
    locationName: 'Vancouver',
    practiceLanguageCode: 'en',
    status: 'PENDING',
    invitedDaysAgo: 0,
    availableInDays: [1, 10],
    messages: [
      {
        from: 'traveler',
        body: "Hey Emma, I'm Bruno from Brazil. I'm in Vancouver for two weeks and want to improve my English before a job interview. Would you be up for a walk around Stanley Park?"
      },
      {
        from: 'localGuide',
        body: 'Hi Bruno! Sounds fun. Is the morning or the afternoon better for you?'
      },
      { from: 'traveler', body: 'Afternoon is perfect, thanks!' }
    ]
  },
  // Emma's meetups (/local/meetups)
  {
    id: 'demo-meetup-3',
    traveler: 'sofia',
    localGuide: 'emma',
    locationName: 'Vancouver',
    practiceLanguageCode: 'en',
    status: 'SCHEDULED',
    invitedDaysAgo: 4,
    availableInDays: [1, 5],
    scheduled: { inDays: 2, time: '15:00', meetingPoint: 'Waterfront Station, main entrance' },
    messages: [
      {
        from: 'traveler',
        body: "Hola Emma! I'm Sofía, an architect from Mexico City. I'd love to see some of Vancouver's buildings with a local and practice my English while we walk."
      },
      { from: 'localGuide', body: 'I know just the route! Let’s meet at Waterfront Station.' },
      { from: 'traveler', body: 'Perfect, see you there!' }
    ]
  },
  {
    // The meetup time has passed and Emma already pressed "We met!": Bruno can confirm it.
    id: 'demo-meetup-4',
    traveler: 'bruno',
    localGuide: 'emma',
    locationName: 'Vancouver',
    practiceLanguageCode: 'fr',
    status: 'SCHEDULED',
    invitedDaysAgo: 6,
    availableInDays: [-3, 0],
    scheduled: { inDays: -1, time: '10:30', meetingPoint: 'Granville Island Public Market' },
    localGuideMet: true,
    messages: [
      {
        from: 'traveler',
        body: "Salut Emma ! I'm also learning French and saw that you speak it natively. Could we do a French-only coffee chat?"
      },
      { from: 'localGuide', body: 'Avec plaisir ! On se voit au café près de Granville Island.' }
    ]
  },
  {
    id: 'demo-meetup-5',
    traveler: 'yuki',
    localGuide: 'emma',
    locationName: 'Vancouver',
    practiceLanguageCode: 'en',
    status: 'COMPLETED',
    invitedDaysAgo: 14,
    availableInDays: [-12, -8],
    scheduled: { inDays: -10, time: '18:00', meetingPoint: 'English Bay, by the Inukshuk' },
    travelerMet: true,
    localGuideMet: true,
    messages: [
      {
        from: 'traveler',
        body: 'Hi Emma, could you show me a good place to watch the sunset? I want to practice ordering food in English too.'
      },
      { from: 'localGuide', body: 'English Bay is the spot! Let’s get fish and chips first.' },
      { from: 'traveler', body: 'Thank you for today, it was so much fun!' }
    ]
  },
  // Chatting to agree on a time
  {
    // Lucas proposed a time: Yuki can accept it.
    id: 'demo-meetup-6',
    traveler: 'yuki',
    localGuide: 'lucas',
    locationName: 'Toronto',
    practiceLanguageCode: 'en',
    status: 'IN_TALKS',
    invitedDaysAgo: 3,
    availableInDays: [4, 9],
    proposal: {
      by: 'localGuide',
      inDays: 6,
      time: '13:00',
      meetingPoint: 'Kensington Market, Augusta Ave entrance'
    },
    messages: [
      {
        from: 'traveler',
        body: "Hi Lucas! I'm visiting Toronto next week. Could we meet at Kensington Market? I'd like to practice small talk in English."
      },
      { from: 'localGuide', body: 'Sure! I’ll show you my favourite empanada place.' },
      { from: 'localGuide', body: 'I proposed a time below, does that work for you?' }
    ]
  },
  {
    // No time proposed yet: either of them can propose one.
    id: 'demo-meetup-9',
    traveler: 'sofia',
    localGuide: 'priya',
    locationName: 'Vancouver',
    practiceLanguageCode: 'en',
    status: 'IN_TALKS',
    invitedDaysAgo: 2,
    availableInDays: [3, 12],
    messages: [
      {
        from: 'traveler',
        body: 'Hi Priya! Would you like to walk the seawall and chat in English one evening?'
      },
      { from: 'localGuide', body: 'Love that idea! Which evening works best for you?' }
    ]
  },
  // Declined and expired
  {
    id: 'demo-meetup-7',
    traveler: 'yuki',
    localGuide: 'priya',
    locationName: 'Vancouver',
    practiceLanguageCode: 'en',
    status: 'REFUSED',
    invitedDaysAgo: 3,
    availableInDays: [1, 3],
    messages: [
      {
        from: 'traveler',
        body: 'Hi Priya! Would you like to meet for bubble tea and an English chat this week?'
      }
    ]
  },
  {
    id: 'demo-meetup-8',
    traveler: 'sofia',
    localGuide: 'lucas',
    locationName: 'Toronto',
    practiceLanguageCode: 'en',
    status: 'PENDING',
    invitedDaysAgo: 1,
    availableInDays: [2, 7],
    messages: [
      {
        from: 'traveler',
        body: "Hi Lucas, I'm going to be in Toronto for a conference. Would you have time to show me the Distillery District?"
      }
    ]
  },
  {
    // Lucas never answered and Bruno's last available day has passed: it's expired.
    id: 'demo-meetup-10',
    traveler: 'bruno',
    localGuide: 'lucas',
    locationName: 'Toronto',
    practiceLanguageCode: 'fr',
    status: 'PENDING',
    invitedDaysAgo: 8,
    availableInDays: [-5, -2],
    messages: [
      {
        from: 'traveler',
        body: 'Salut Lucas ! Un café en français à Toronto cette semaine ?'
      }
    ]
  }
]
