import type { AvatarCode } from '../../src/lib/constants/avatars'
import type { CountryCode } from '../../src/lib/constants/countries'
import type { LanguageCode } from '../../src/lib/constants/languages'
import type { InterestCode } from '../../src/lib/constants/profile-options'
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
    // The character shown instead of a photo (AVATAR_CODES).
    avatarCode: AvatarCode
    bio: string
    dateOfBirth: string
    nativeLanguageCodes: LanguageCode[]
    learningLanguageCodes: LanguageCode[]
    // At least 3, like real profiles (MIN_INTERESTS).
    interestCodes: InterestCode[]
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
      avatarCode: 'dog',
      bio: 'Born and raised in Vancouver. I love hiking, coffee shops and showing visitors the best ramen in town.',
      dateOfBirth: '1995-04-12',
      nativeLanguageCodes: ['en', 'fr'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['hiking', 'cafes', 'food', 'nature'],
      locationName: 'Vancouver'
    }
  },
  lucas: {
    name: 'Lucas Martin',
    email: 'lucas@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'crocodile',
      bio: 'Montréal-born, Toronto-based. Board games, street food and long walks by the lake.',
      dateOfBirth: '1992-09-30',
      nativeLanguageCodes: ['fr', 'en'],
      learningLanguageCodes: ['pt', 'es'],
      interestCodes: ['food', 'music', 'gaming', 'history'],
      locationName: 'Toronto'
    }
  },
  priya: {
    name: 'Priya Patel',
    email: 'priya@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'cat',
      bio: 'Software developer who loves K-dramas and the seawall at sunset.',
      dateOfBirth: '1998-01-21',
      nativeLanguageCodes: ['en', 'hi'],
      learningLanguageCodes: ['ko'],
      interestCodes: ['cafes', 'street-food', 'anime', 'photography'],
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
      avatarCode: 'fox',
      bio: 'Barista and amateur historian. I know every coffee shop in Mount Pleasant.',
      dateOfBirth: '1999-07-19',
      nativeLanguageCodes: ['en'],
      learningLanguageCodes: ['es'],
      interestCodes: ['cafes', 'history', 'music'],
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
      avatarCode: 'panda',
      bio: '',
      dateOfBirth: '1997-12-02',
      nativeLanguageCodes: ['en', 'zh'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['art', 'shopping', 'vintage'],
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
      avatarCode: 'rabbit',
      bio: 'Studying English in Canada for six months. I play guitar and take too many photos.',
      dateOfBirth: '2000-06-05',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['music', 'photography', 'food', 'anime']
    }
  },
  bruno: {
    name: 'Bruno Silva',
    email: 'bruno@example.com',
    localGuideStatus: 'NONE',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'crocodile',
      bio: 'Backpacking through Canada. Football, photography and trying every local beer.',
      dateOfBirth: '1996-11-17',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['en', 'fr'],
      interestCodes: ['sports', 'photography', 'nightlife', 'food']
    }
  },
  sofia: {
    name: 'Sofía García',
    email: 'sofia@example.com',
    localGuideStatus: 'NONE',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'cat',
      bio: 'Architect on a working holiday. Ask me about tacos and modern buildings.',
      dateOfBirth: '1994-03-08',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['en'],
      interestCodes: ['art', 'history', 'street-food', 'shopping']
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
  // The language they practice. Seeded only once it's agreed: on scheduled/completed meetups, and
  // on the open proposal (see seed.ts).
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
  // Reviews written after the meetup ("We met!"): by the traveler about the guide and the other
  // way around. Re-running the seed resets them.
  reviews?: {
    byTraveler?: DemoReview
    byLocalGuide?: DemoReview
  }
}

type DemoReview = { rating: number; comment?: string }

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
    ],
    // Only Emma reviewed: log in as Yuki to write the other review.
    reviews: {
      byLocalGuide: {
        rating: 5,
        comment:
          'Yuki was curious about everything and practiced English the whole evening. Great company!'
      }
    }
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
  },
  // Past meetups with reviews, so ratings show up in Discover, profiles and requests.
  {
    id: 'demo-meetup-11',
    traveler: 'sofia',
    localGuide: 'lucas',
    locationName: 'Toronto',
    practiceLanguageCode: 'fr',
    status: 'COMPLETED',
    invitedDaysAgo: 24,
    availableInDays: [-22, -18],
    scheduled: { inDays: -20, time: '11:00', meetingPoint: 'St. Lawrence Market, front doors' },
    travelerMet: true,
    localGuideMet: true,
    messages: [
      {
        from: 'traveler',
        body: 'Bonjour Lucas ! Could we practice French while walking around a market?'
      }
    ],
    reviews: {
      byTraveler: {
        rating: 5,
        comment: 'Lucas is so patient! We spoke French for two hours and I learned a lot.'
      },
      byLocalGuide: { rating: 5, comment: 'Sofía was a lot of fun, and her French is great.' }
    }
  },
  {
    id: 'demo-meetup-12',
    traveler: 'bruno',
    localGuide: 'priya',
    locationName: 'Vancouver',
    practiceLanguageCode: 'en',
    status: 'COMPLETED',
    invitedDaysAgo: 18,
    availableInDays: [-16, -14],
    scheduled: { inDays: -15, time: '17:30', meetingPoint: 'Main Street Station' },
    travelerMet: true,
    localGuideMet: true,
    messages: [
      { from: 'traveler', body: 'Hi Priya! Want to grab bubble tea and chat in English?' }
    ],
    reviews: {
      byTraveler: { rating: 4, comment: 'Nice chat and great bubble tea recommendations.' },
      byLocalGuide: { rating: 3, comment: 'Bruno arrived 30 minutes late, but it was fun.' }
    }
  },
  {
    id: 'demo-meetup-13',
    traveler: 'sofia',
    localGuide: 'emma',
    locationName: 'Vancouver',
    practiceLanguageCode: 'en',
    status: 'COMPLETED',
    invitedDaysAgo: 34,
    availableInDays: [-32, -28],
    scheduled: { inDays: -30, time: '14:00', meetingPoint: 'Granville Island Public Market' },
    travelerMet: true,
    localGuideMet: true,
    messages: [{ from: 'traveler', body: 'Hi Emma! Could you show me Granville Island?' }],
    reviews: {
      byTraveler: { rating: 4 },
      byLocalGuide: { rating: 5, comment: 'Sofía asked the best questions about the city.' }
    }
  },
  {
    // Only Bruno reviewed: log in as Lucas to write the other review.
    id: 'demo-meetup-14',
    traveler: 'bruno',
    localGuide: 'lucas',
    locationName: 'Toronto',
    practiceLanguageCode: 'fr',
    status: 'COMPLETED',
    invitedDaysAgo: 28,
    availableInDays: [-27, -25],
    scheduled: { inDays: -26, time: '19:00', meetingPoint: 'Distillery District, main gate' },
    travelerMet: true,
    localGuideMet: true,
    messages: [{ from: 'traveler', body: 'Salut Lucas, un apéro en français ?' }],
    reviews: {
      byTraveler: { rating: 4, comment: 'Lucas knows the best spots in the Distillery District.' }
    }
  }
]
