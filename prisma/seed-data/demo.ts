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
    // What the local guide can show travelers (max 400 chars), used by the AI guide search.
    // Required for local guides, so only users who applied have one.
    specialty?: string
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
      specialty:
        'Coffee shop hopping in Kitsilano and Main Street, easy hikes around Stanley Park and the best ramen on Robson Street.',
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
      specialty:
        'Board game cafés, street food in Kensington Market and long walks along the Toronto waterfront, in English or French.',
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
      specialty:
        'K-drama filming spots, Korean cafés on Robson Street and sunset walks on the Stanley Park seawall.',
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
      specialty:
        "Coffee shops in Mount Pleasant and the history of Vancouver's oldest neighbourhoods.",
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
      specialty: 'Art galleries on Queen West, vintage shopping and the best dim sum in Chinatown.',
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

// More approved local guides, 5 in each location, so the AI guide search has people to find.
// Seeded like DEMO_USERS, but not listed on the login page and not in any meetup.
export const DEMO_GUIDES: DemoUser[] = [
  {
    name: 'Liam Wilson',
    email: 'guide-vancouver-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'dog',
      bio: 'Outdoor guide who grew up on the North Shore.',
      specialty:
        'Day hikes on the North Shore: the Grouse Grind, Lynn Canyon and kayaking in Deep Cove. I know trails for every fitness level and the best viewpoints for sunrise photos.',
      dateOfBirth: '1985-01-01',
      nativeLanguageCodes: ['en'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['hiking', 'nature', 'photography'],
      locationName: 'Vancouver'
    }
  },
  {
    name: 'Mei Wong',
    email: 'guide-vancouver-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'crocodile',
      bio: 'Foodie from Richmond.',
      specialty:
        'Asian food crawls in Richmond: night market snacks, dim sum breakfasts and bubble tea spots locals actually go to. Perfect if you want to eat your way through the city.',
      dateOfBirth: '1986-08-12',
      nativeLanguageCodes: ['en', 'zh'],
      learningLanguageCodes: ['ko'],
      interestCodes: ['food', 'street-food', 'shopping'],
      locationName: 'Vancouver'
    }
  },
  {
    name: 'Ethan Clarke',
    email: 'guide-vancouver-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'cat',
      bio: 'Bartender in Gastown.',
      specialty:
        'Craft beer and cocktail bars in Gastown and on Main Street, plus live music venues for indie and jazz. I can show you where to go out any night of the week.',
      dateOfBirth: '1987-03-23',
      nativeLanguageCodes: ['en'],
      learningLanguageCodes: ['es'],
      interestCodes: ['nightlife', 'music', 'food'],
      locationName: 'Vancouver'
    }
  },
  {
    name: 'Ava Thompson',
    email: 'guide-vancouver-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'fox',
      bio: 'Art history grad and coffee lover.',
      specialty:
        'Studios on Granville Island, street murals in Mount Pleasant and Indigenous art at the Museum of Anthropology, with coffee stops in between.',
      dateOfBirth: '1988-10-06',
      nativeLanguageCodes: ['en'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['art', 'history', 'cafes'],
      locationName: 'Vancouver'
    }
  },
  {
    name: 'Kenji Mori',
    email: 'guide-vancouver-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'panda',
      bio: 'Moved from Osaka to ski and never left.',
      specialty:
        'Cycling the Stanley Park seawall, beach volleyball at Kitsilano and winter day trips to Whistler for skiing and snowboarding.',
      dateOfBirth: '1989-05-17',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['sports', 'nature', 'photography'],
      locationName: 'Vancouver'
    }
  },
  {
    name: 'Grace Lee',
    email: 'guide-toronto-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'rabbit',
      bio: 'Korean-Canadian foodie.',
      specialty:
        'Food tours of Kensington Market, St. Lawrence Market and Koreatown: peameal bacon sandwiches, Jamaican patties and the best Korean fried chicken in the city.',
      dateOfBirth: '1990-12-28',
      nativeLanguageCodes: ['en', 'ko'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['food', 'street-food', 'cafes'],
      locationName: 'Toronto'
    }
  },
  {
    name: 'Daniel Rossi',
    email: 'guide-toronto-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'dog',
      bio: 'Lifelong Raptors and Blue Jays fan.',
      specialty:
        'Game nights at Scotiabank Arena and the Rogers Centre, sports bars in Little Italy and live music on Queen Street West.',
      dateOfBirth: '1991-07-11',
      nativeLanguageCodes: ['en', 'it'],
      learningLanguageCodes: ['pt'],
      interestCodes: ['sports', 'nightlife', 'music'],
      locationName: 'Toronto'
    }
  },
  {
    name: 'Aisha Khan',
    email: 'guide-toronto-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'crocodile',
      bio: 'Designer who thrifts every weekend.',
      specialty:
        'Vintage shops on Queen West and in Kensington, galleries in the Distillery District and local design markets.',
      dateOfBirth: '1992-02-22',
      nativeLanguageCodes: ['en', 'hi'],
      learningLanguageCodes: ['es'],
      interestCodes: ['art', 'shopping', 'vintage'],
      locationName: 'Toronto'
    }
  },
  {
    name: 'Jacob Miller',
    email: 'guide-toronto-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'cat',
      bio: 'Amateur photographer.',
      specialty:
        'The Toronto Islands by ferry for the best skyline views, Casa Loma and the historic Distillery District, and day trips to Niagara Falls.',
      dateOfBirth: '1993-09-05',
      nativeLanguageCodes: ['en'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['history', 'photography', 'nature'],
      locationName: 'Toronto'
    }
  },
  {
    name: 'Sara Haddad',
    email: 'guide-toronto-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'fox',
      bio: 'Cosplayer and board game nerd.',
      specialty:
        'Anime and manga shops downtown, board game cafés, retro arcades and cosplay events like Anime North.',
      dateOfBirth: '1994-04-16',
      nativeLanguageCodes: ['en', 'ar'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['anime', 'gaming', 'cafes'],
      locationName: 'Toronto'
    }
  },
  {
    name: 'Owen Fraser',
    email: 'guide-victoria-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'panda',
      bio: 'Marine biology student.',
      specialty:
        'Whale-watching tours, tide pools and coastal hikes along the Juan de Fuca Trail. Bring a camera for orcas and sea lions.',
      dateOfBirth: '1995-11-27',
      nativeLanguageCodes: ['en'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['nature', 'photography', 'hiking'],
      locationName: 'Victoria'
    }
  },
  {
    name: 'Emily Hart',
    email: 'guide-victoria-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'rabbit',
      bio: 'Loves old buildings and afternoon tea.',
      specialty:
        'Afternoon tea at the Empress, the BC Parliament Buildings, Craigdarroch Castle and the historic Inner Harbour.',
      dateOfBirth: '1996-06-10',
      nativeLanguageCodes: ['en'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['history', 'cafes', 'art'],
      locationName: 'Victoria'
    }
  },
  {
    name: 'Ryan Cho',
    email: 'guide-victoria-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'dog',
      bio: 'Chef at a seafood restaurant.',
      specialty:
        "Fish and chips at Fisherman's Wharf, Chinatown and Fan Tan Alley, craft breweries and the harbour food trucks.",
      dateOfBirth: '1997-01-21',
      nativeLanguageCodes: ['en', 'ko'],
      learningLanguageCodes: ['es'],
      interestCodes: ['food', 'street-food', 'nightlife'],
      locationName: 'Victoria'
    }
  },
  {
    name: 'Hannah Price',
    email: 'guide-victoria-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'crocodile',
      bio: 'Gardener and plant lover.',
      specialty:
        "Butchart Gardens in every season, the Dallas Road cliffs and farmers' markets for local flowers and honey.",
      dateOfBirth: '1998-08-04',
      nativeLanguageCodes: ['en'],
      learningLanguageCodes: ['de'],
      interestCodes: ['nature', 'photography', 'shopping'],
      locationName: 'Victoria'
    }
  },
  {
    name: 'Marc Dubois',
    email: 'guide-victoria-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'cat',
      bio: 'Kayak instructor.',
      specialty:
        'Sea kayaking around the harbour and Discovery Island, cycling the Galloping Goose Trail and paddleboarding on Elk Lake.',
      dateOfBirth: '1999-03-15',
      nativeLanguageCodes: ['fr', 'en'],
      learningLanguageCodes: ['pt'],
      interestCodes: ['sports', 'nature', 'hiking'],
      locationName: 'Victoria'
    }
  },
  {
    name: 'Camille Gagnon',
    email: 'guide-montreal-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'fox',
      bio: 'Born in the Plateau.',
      specialty:
        'Bagels in Mile End, poutine at midnight, smoked meat sandwiches and the Jean-Talon Market. The real Montreal food map.',
      dateOfBirth: '1985-10-26',
      nativeLanguageCodes: ['fr', 'en'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['food', 'cafes', 'street-food'],
      locationName: 'Montreal'
    }
  },
  {
    name: 'Antoine Roy',
    email: 'guide-montreal-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'panda',
      bio: 'DJ on weekends.',
      specialty:
        'Jazz bars, electronic music clubs on Saint-Laurent and the summer festivals: the Jazz Festival, Osheaga and Just for Laughs.',
      dateOfBirth: '1986-05-09',
      nativeLanguageCodes: ['fr', 'en'],
      learningLanguageCodes: ['es'],
      interestCodes: ['nightlife', 'music', 'art'],
      locationName: 'Montreal'
    }
  },
  {
    name: 'Léa Bouchard',
    email: 'guide-montreal-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'rabbit',
      bio: 'Tour guide in Old Montreal.',
      specialty:
        "Old Montreal's cobblestone streets, Notre-Dame Basilica, the Old Port and the murals of Saint-Laurent Boulevard, in French or English.",
      dateOfBirth: '1987-12-20',
      nativeLanguageCodes: ['fr'],
      learningLanguageCodes: ['en'],
      interestCodes: ['history', 'art', 'photography'],
      locationName: 'Montreal'
    }
  },
  {
    name: 'Félix Côté',
    email: 'guide-montreal-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'dog',
      bio: 'Video game developer.',
      specialty:
        "Montreal's video game studio scene, retro arcades, comic book stores and vintage shops in Mile End.",
      dateOfBirth: '1988-07-03',
      nativeLanguageCodes: ['fr', 'en'],
      learningLanguageCodes: ['ko'],
      interestCodes: ['gaming', 'anime', 'vintage'],
      locationName: 'Montreal'
    }
  },
  {
    name: 'Nadia Benali',
    email: 'guide-montreal-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'crocodile',
      bio: 'Runner and cyclist.',
      specialty:
        'Hiking up Mount Royal to the lookout, cycling along the Lachine Canal and outdoor ice skating in winter.',
      dateOfBirth: '1989-02-14',
      nativeLanguageCodes: ['fr', 'ar'],
      learningLanguageCodes: ['pt'],
      interestCodes: ['hiking', 'nature', 'sports'],
      locationName: 'Montreal'
    }
  },
  {
    name: 'Julie Pelletier',
    email: 'guide-quebec-city-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'cat',
      bio: 'History teacher.',
      specialty:
        'The walls of Old Québec, the Château Frontenac, Place Royale and the Plains of Abraham, with lots of stories about New France.',
      dateOfBirth: '1990-09-25',
      nativeLanguageCodes: ['fr'],
      learningLanguageCodes: ['en'],
      interestCodes: ['history', 'photography', 'art'],
      locationName: 'Quebec City'
    }
  },
  {
    name: 'Mathieu Lavoie',
    email: 'guide-quebec-city-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'fox',
      bio: 'Pastry chef.',
      specialty:
        'Crêperies and bakeries in Petit-Champlain, maple taffy on snow, cheese shops and the Old Port Market.',
      dateOfBirth: '1991-04-08',
      nativeLanguageCodes: ['fr'],
      learningLanguageCodes: ['es'],
      interestCodes: ['food', 'cafes', 'shopping'],
      locationName: 'Quebec City'
    }
  },
  {
    name: 'Sophie Morin',
    email: 'guide-quebec-city-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'panda',
      bio: 'Weekend hiker.',
      specialty:
        "Montmorency Falls, Île d'Orléans by bike and Jacques-Cartier National Park for hiking and canoeing.",
      dateOfBirth: '1992-11-19',
      nativeLanguageCodes: ['fr', 'en'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['nature', 'hiking', 'photography'],
      locationName: 'Quebec City'
    }
  },
  {
    name: 'Gabriel Fortin',
    email: 'guide-quebec-city-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'rabbit',
      bio: 'Musician.',
      specialty:
        "Boîtes à chansons with Québécois folk music, pubs on Grande Allée and the Festival d'été summer concerts.",
      dateOfBirth: '1993-06-02',
      nativeLanguageCodes: ['fr'],
      learningLanguageCodes: ['en'],
      interestCodes: ['nightlife', 'music', 'food'],
      locationName: 'Quebec City'
    }
  },
  {
    name: 'Émilie Caron',
    email: 'guide-quebec-city-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'dog',
      bio: 'Winter sports fan.',
      specialty:
        'The Winter Carnival, skiing at Mont-Sainte-Anne, dog sledding and a night visit to the Ice Hotel.',
      dateOfBirth: '1994-01-13',
      nativeLanguageCodes: ['fr', 'en'],
      learningLanguageCodes: ['de'],
      interestCodes: ['sports', 'nature', 'shopping'],
      locationName: 'Quebec City'
    }
  },
  {
    name: 'Thomas Wright',
    email: 'guide-ottawa-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'crocodile',
      bio: 'Works at a museum.',
      specialty:
        'Parliament Hill, the National Gallery, the Canadian War Museum and the Changing of the Guard in summer.',
      dateOfBirth: '1995-08-24',
      nativeLanguageCodes: ['en', 'fr'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['history', 'art', 'photography'],
      locationName: 'Ottawa'
    }
  },
  {
    name: 'Isabelle Leclerc',
    email: 'guide-ottawa-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'cat',
      bio: 'Food blogger.',
      specialty:
        'The ByWard Market: BeaverTails, maple treats, local cheese and cafés, plus brunch spots in the Glebe.',
      dateOfBirth: '1996-03-07',
      nativeLanguageCodes: ['fr', 'en'],
      learningLanguageCodes: ['es'],
      interestCodes: ['food', 'cafes', 'shopping'],
      locationName: 'Ottawa'
    }
  },
  {
    name: 'Kevin Nguyen',
    email: 'guide-ottawa-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'fox',
      bio: 'Hockey player and skater.',
      specialty:
        'Skating on the Rideau Canal Skateway in winter, Ottawa Senators hockey games and hiking in Gatineau Park.',
      dateOfBirth: '1997-10-18',
      nativeLanguageCodes: ['en', 'vi'],
      learningLanguageCodes: ['ko'],
      interestCodes: ['sports', 'nature', 'hiking'],
      locationName: 'Ottawa'
    }
  },
  {
    name: 'Laura Bennett',
    email: 'guide-ottawa-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'panda',
      bio: 'Indie music fan.',
      specialty:
        'Live music on Elgin and Bank Street, the Bluesfest summer festival and local craft breweries.',
      dateOfBirth: '1998-05-01',
      nativeLanguageCodes: ['en'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['music', 'nightlife', 'art'],
      locationName: 'Ottawa'
    }
  },
  {
    name: 'Ahmed Hassan',
    email: 'guide-ottawa-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'rabbit',
      bio: 'Board gamer.',
      specialty:
        'Board game cafés, comic shops and the Ottawa Comiccon, plus the best spots for bubble tea.',
      dateOfBirth: '1999-12-12',
      nativeLanguageCodes: ['en', 'ar'],
      learningLanguageCodes: ['pt'],
      interestCodes: ['gaming', 'anime', 'cafes'],
      locationName: 'Ottawa'
    }
  },
  {
    name: 'Tyler Johnson',
    email: 'guide-calgary-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'dog',
      bio: 'Cowboy hat on, hiking boots ready.',
      specialty:
        'The Calgary Stampede in July: rodeo, chuckwagon races and pancake breakfasts. The rest of the year, hiking in Kananaskis.',
      dateOfBirth: '1985-07-23',
      nativeLanguageCodes: ['en'],
      learningLanguageCodes: ['es'],
      interestCodes: ['sports', 'nature', 'hiking'],
      locationName: 'Calgary'
    }
  },
  {
    name: 'Jessica Moore',
    email: 'guide-calgary-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'crocodile',
      bio: 'Restaurant manager.',
      specialty: 'Alberta beef steakhouses, the bars on 17th Avenue and brunch in Inglewood.',
      dateOfBirth: '1986-02-06',
      nativeLanguageCodes: ['en'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['food', 'nightlife', 'cafes'],
      locationName: 'Calgary'
    }
  },
  {
    name: 'Raj Singh',
    email: 'guide-calgary-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'cat',
      bio: 'Photographer.',
      specialty:
        'Heritage Park, the Glenbow and Studio Bell music museums, and sunrise photos from the Peace Bridge.',
      dateOfBirth: '1987-09-17',
      nativeLanguageCodes: ['en', 'pa'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['history', 'art', 'photography'],
      locationName: 'Calgary'
    }
  },
  {
    name: 'Megan Scott',
    email: 'guide-calgary-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'fox',
      bio: 'Ski instructor.',
      specialty:
        'Day trips to Lake Louise and Sunshine Village for skiing, and mountain biking at Canada Olympic Park.',
      dateOfBirth: '1988-04-28',
      nativeLanguageCodes: ['en'],
      learningLanguageCodes: ['de'],
      interestCodes: ['sports', 'hiking', 'nature'],
      locationName: 'Calgary'
    }
  },
  {
    name: 'Diego Ramírez',
    email: 'guide-calgary-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'panda',
      bio: 'Moved from Mexico, now a country music fan.',
      specialty: 'Country music bars, line dancing lessons and the food trucks on Stephen Avenue.',
      dateOfBirth: '1989-11-11',
      nativeLanguageCodes: ['es', 'en'],
      learningLanguageCodes: ['pt'],
      interestCodes: ['music', 'nightlife', 'street-food'],
      locationName: 'Calgary'
    }
  },
  {
    name: 'Chris Anderson',
    email: 'guide-banff-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'rabbit',
      bio: 'Mountain guide.',
      specialty:
        'Hikes to the Lake Agnes Tea House, Johnston Canyon and Sulphur Mountain, plus wildlife spotting: elk, bighorn sheep and bears from a safe distance.',
      dateOfBirth: '1990-06-22',
      nativeLanguageCodes: ['en'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['hiking', 'nature', 'photography'],
      locationName: 'Banff'
    }
  },
  {
    name: 'Yumi Kato',
    email: 'guide-banff-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'dog',
      bio: 'Moved from Japan for the mountains.',
      specialty:
        'Sunrise photo spots at Moraine Lake and Lake Louise, the Bow Valley Parkway and cozy mountain cafés.',
      dateOfBirth: '1991-01-05',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['photography', 'nature', 'cafes'],
      locationName: 'Banff'
    }
  },
  {
    name: 'Ben Taylor',
    email: 'guide-banff-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'crocodile',
      bio: 'Ski bum.',
      specialty:
        'Skiing and snowboarding at Sunshine and Norquay, canyon ice walks in winter and canoeing on Lake Louise in summer.',
      dateOfBirth: '1992-08-16',
      nativeLanguageCodes: ['en'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['sports', 'nature', 'hiking'],
      locationName: 'Banff'
    }
  },
  {
    name: 'Claire Dupont',
    email: 'guide-banff-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'cat',
      bio: 'Works at a mountain hotel.',
      specialty: 'Banff Avenue: fondue, craft beer, après-ski bars and souvenir shopping.',
      dateOfBirth: '1993-03-27',
      nativeLanguageCodes: ['fr', 'en'],
      learningLanguageCodes: ['es'],
      interestCodes: ['food', 'nightlife', 'shopping'],
      locationName: 'Banff'
    }
  },
  {
    name: 'Nathan Hill',
    email: 'guide-banff-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'fox',
      bio: 'Park interpreter.',
      specialty:
        "The Banff Upper Hot Springs, the Cave and Basin historic site and the story of Canada's first national park.",
      dateOfBirth: '1994-10-10',
      nativeLanguageCodes: ['en'],
      learningLanguageCodes: ['ko'],
      interestCodes: ['history', 'nature', 'art'],
      locationName: 'Banff'
    }
  },
  {
    name: 'Sean MacDonald',
    email: 'guide-halifax-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'panda',
      bio: "Fisherman's son.",
      specialty:
        'Lobster rolls, oysters and the Halifax donair, then Celtic live music in the pubs on Argyle Street.',
      dateOfBirth: '1995-05-21',
      nativeLanguageCodes: ['en'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['food', 'nightlife', 'music'],
      locationName: 'Halifax'
    }
  },
  {
    name: "Molly O'Brien",
    email: 'guide-halifax-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'rabbit',
      bio: 'History buff.',
      specialty:
        "The Citadel, the Pier 21 immigration museum, the Titanic graves and a drive to the Peggy's Cove lighthouse.",
      dateOfBirth: '1996-12-04',
      nativeLanguageCodes: ['en'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['history', 'photography', 'nature'],
      locationName: 'Halifax'
    }
  },
  {
    name: 'Jordan Clarke',
    email: 'guide-halifax-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'dog',
      bio: 'Surfer.',
      specialty:
        'Surfing at Lawrencetown Beach, sea kayaking and coastal trails along the Eastern Shore.',
      dateOfBirth: '1997-07-15',
      nativeLanguageCodes: ['en'],
      learningLanguageCodes: ['es'],
      interestCodes: ['nature', 'sports', 'hiking'],
      locationName: 'Halifax'
    }
  },
  {
    name: 'Amélie Arsenault',
    email: 'guide-halifax-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'crocodile',
      bio: 'Artisan.',
      specialty:
        'The Hydrostone Market, local craft shops and the folk art at the Art Gallery of Nova Scotia.',
      dateOfBirth: '1998-02-26',
      nativeLanguageCodes: ['fr', 'en'],
      learningLanguageCodes: ['pt'],
      interestCodes: ['art', 'shopping', 'vintage'],
      locationName: 'Halifax'
    }
  },
  {
    name: 'Ian Murphy',
    email: 'guide-halifax-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'CA',
      avatarCode: 'cat',
      bio: 'Coffee roaster.',
      specialty:
        "The waterfront boardwalk, the Halifax Seaport Farmers' Market, local cafés and craft cideries.",
      dateOfBirth: '1999-09-09',
      nativeLanguageCodes: ['en'],
      learningLanguageCodes: ['de'],
      interestCodes: ['cafes', 'food', 'shopping'],
      locationName: 'Halifax'
    }
  },
  {
    name: 'Haruto Sato',
    email: 'guide-tokyo-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'fox',
      bio: 'Lifelong otaku from Tokyo.',
      specialty:
        'Otaku culture in Akihabara and Nakano Broadway: anime and manga shops, figure stores, retro game shops and maid cafés. I can help you find rare items.',
      dateOfBirth: '1985-04-20',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['anime', 'gaming', 'shopping'],
      locationName: 'Tokyo'
    }
  },
  {
    name: 'Yui Suzuki',
    email: 'guide-tokyo-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'panda',
      bio: 'Bar hopper.',
      specialty:
        'Tokyo nightlife: tiny bars in Shinjuku Golden Gai, izakaya in Omoide Yokocho, karaoke and live houses in Shibuya.',
      dateOfBirth: '1986-11-03',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en', 'fr'],
      interestCodes: ['nightlife', 'music', 'food'],
      locationName: 'Tokyo'
    }
  },
  {
    name: 'Ren Takahashi',
    email: 'guide-tokyo-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'rabbit',
      bio: 'Ramen fanatic.',
      specialty:
        'Ramen and sushi: breakfast at the Tsukiji Outer Market, standing sushi bars, my favourite ramen shops and depachika food halls.',
      dateOfBirth: '1987-06-14',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['es'],
      interestCodes: ['food', 'street-food', 'cafes'],
      locationName: 'Tokyo'
    }
  },
  {
    name: 'Sakura Ito',
    email: 'guide-tokyo-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'dog',
      bio: 'Grew up in Yanaka.',
      specialty:
        "Old Tokyo: Senso-ji in Asakusa, Yanaka's temples and old streets, Meiji Shrine and traditional craft shops.",
      dateOfBirth: '1988-01-25',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['temples', 'history', 'photography'],
      locationName: 'Tokyo'
    }
  },
  {
    name: 'Sota Watanabe',
    email: 'guide-tokyo-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'crocodile',
      bio: 'Fashion student.',
      specialty:
        'Street fashion in Harajuku, vintage shops in Shimokitazawa and the teamLab digital art museums.',
      dateOfBirth: '1989-08-08',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['pt'],
      interestCodes: ['vintage', 'shopping', 'art'],
      locationName: 'Tokyo'
    }
  },
  {
    name: 'Daiki Yamamoto',
    email: 'guide-osaka-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'cat',
      bio: 'Born in Namba.',
      specialty:
        'Street food in Dotonbori: takoyaki, okonomiyaki and kushikatsu in Shinsekai. Osaka is the kitchen of Japan!',
      dateOfBirth: '1990-03-19',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['street-food', 'food', 'nightlife'],
      locationName: 'Osaka'
    }
  },
  {
    name: 'Aoi Nakamura',
    email: 'guide-osaka-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'fox',
      bio: 'Gamer.',
      specialty:
        'Den Den Town for video games and anime goods, plus tips for Universal Studios Japan and Super Nintendo World.',
      dateOfBirth: '1991-10-02',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['ko'],
      interestCodes: ['gaming', 'anime', 'shopping'],
      locationName: 'Osaka'
    }
  },
  {
    name: 'Kaito Kobayashi',
    email: 'guide-osaka-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'panda',
      bio: 'History lover.',
      specialty:
        'Osaka Castle, Shitennoji temple and the retro Shinsekai area around Tsutenkaku Tower.',
      dateOfBirth: '1992-05-13',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['history', 'temples', 'photography'],
      locationName: 'Osaka'
    }
  },
  {
    name: 'Hina Yoshida',
    email: 'guide-osaka-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'rabbit',
      bio: 'Comedy fan.',
      specialty:
        'Manzai comedy shows in Namba, live music bars and the Umeda Sky Building at night.',
      dateOfBirth: '1993-12-24',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['es'],
      interestCodes: ['nightlife', 'music', 'cafes'],
      locationName: 'Osaka'
    }
  },
  {
    name: 'Riku Yamada',
    email: 'guide-osaka-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'dog',
      bio: 'Hanshin Tigers fan.',
      specialty:
        'Baseball at Koshien Stadium with the loudest fans in Japan, then an izakaya to celebrate (or forget) the game.',
      dateOfBirth: '1994-07-07',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['pt'],
      interestCodes: ['sports', 'food', 'nightlife'],
      locationName: 'Osaka'
    }
  },
  {
    name: 'Mio Sasaki',
    email: 'guide-kyoto-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'crocodile',
      bio: 'Grew up near Gion.',
      specialty:
        'Temples and shrines: Fushimi Inari early in the morning, Kiyomizu-dera, Kinkaku-ji and quiet Zen gardens away from the crowds.',
      dateOfBirth: '1995-02-18',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['temples', 'history', 'photography'],
      locationName: 'Kyoto'
    }
  },
  {
    name: 'Haruki Matsumoto',
    email: 'guide-kyoto-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'cat',
      bio: 'Tea ceremony teacher.',
      specialty:
        'The Japanese tea ceremony, matcha in Uji, kaiseki and tofu cuisine, and wagashi sweets.',
      dateOfBirth: '1996-09-01',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['food', 'cafes', 'art'],
      locationName: 'Kyoto'
    }
  },
  {
    name: 'Nanami Inoue',
    email: 'guide-kyoto-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'fox',
      bio: 'Kimono lover.',
      specialty:
        'Wearing kimono in Gion, Nishijin textile workshops and the antique flea markets at To-ji and Kitano Tenmangu.',
      dateOfBirth: '1997-04-12',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['art', 'shopping', 'vintage'],
      locationName: 'Kyoto'
    }
  },
  {
    name: 'Yuto Kimura',
    email: 'guide-kyoto-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'panda',
      bio: 'Weekend hiker.',
      specialty:
        "The Arashiyama bamboo grove, the Philosopher's Path and hikes from Kurama to Kibune.",
      dateOfBirth: '1998-11-23',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['es'],
      interestCodes: ['nature', 'hiking', 'photography'],
      locationName: 'Kyoto'
    }
  },
  {
    name: 'Koharu Hayashi',
    email: 'guide-kyoto-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'rabbit',
      bio: 'Works in Pontocho.',
      specialty:
        'Evening walks in Pontocho and Gion to spot geiko, sake tasting in Fushimi and izakaya by the Kamo River.',
      dateOfBirth: '1999-06-06',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['ko'],
      interestCodes: ['nightlife', 'food', 'history'],
      locationName: 'Kyoto'
    }
  },
  {
    name: 'Daiki Abe',
    email: 'guide-miyagi-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'dog',
      bio: 'Sendai local who loves gyutan.',
      specialty:
        'Sendai food: grilled beef tongue (gyutan), zunda mochi, fresh sushi at Shiogama port and sake breweries around Miyagi.',
      dateOfBirth: '1989-06-11',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['food', 'street-food', 'nightlife'],
      locationName: 'Miyagi'
    }
  },
  {
    name: 'Mio Endo',
    email: 'guide-miyagi-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'rabbit',
      bio: 'Photographer living by the bay.',
      specialty:
        "Matsushima Bay, one of Japan's three most scenic views: boat cruises, Zuiganji Temple, island bridges and sunset photo spots.",
      dateOfBirth: '1994-09-30',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en', 'zh'],
      interestCodes: ['photography', 'temples', 'nature'],
      locationName: 'Miyagi'
    }
  },
  {
    name: 'Kenta Chiba',
    email: 'guide-miyagi-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'fox',
      bio: 'Onsen and autumn leaves lover.',
      specialty:
        'Hot springs and nature in Miyagi: Akiu and Naruko onsen, Okama crater lake at Zao, fox village and autumn leaves at Naruko Gorge.',
      dateOfBirth: '1985-03-18',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en', 'ko'],
      interestCodes: ['nature', 'hiking', 'photography'],
      locationName: 'Miyagi'
    }
  },
  {
    name: 'Saki Kikuchi',
    email: 'guide-miyagi-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'cat',
      bio: 'Rakuten Eagles fan and festival dancer.',
      specialty:
        'Sendai events: Tanabata festival in August, the Pageant of Starlight in winter, Rakuten Eagles baseball games and Date Masamune history.',
      dateOfBirth: '1997-12-02',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en', 'es'],
      interestCodes: ['sports', 'history', 'music'],
      locationName: 'Miyagi'
    }
  },
  {
    name: 'Takumi Mori',
    email: 'guide-aichi-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'crocodile',
      bio: 'Car nerd from Toyota City.',
      specialty:
        'Car culture in Aichi: Toyota Commemorative Museum, Toyota factory tours, the SCMaglev and Railway Park and Suzuka circuit nearby.',
      dateOfBirth: '1983-08-07',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en', 'de'],
      interestCodes: ['sports', 'history', 'photography'],
      locationName: 'Aichi'
    }
  },
  {
    name: 'Hana Ishikawa',
    email: 'guide-aichi-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'panda',
      bio: 'Nagoya meshi expert.',
      specialty:
        'Nagoya food: hitsumabushi eel, miso katsu, tebasaki chicken wings, kishimen and a huge caf\u00e9 breakfast (morning service).',
      dateOfBirth: '1992-01-25',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['food', 'cafes', 'street-food'],
      locationName: 'Aichi'
    }
  },
  {
    name: 'Shota Kato',
    email: 'guide-aichi-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'dog',
      bio: 'Castle and samurai history fan.',
      specialty:
        'Nagoya Castle and its golden shachihoko, Atsuta Shrine, Inuyama Castle and the old town of Arimatsu with its shibori dyeing.',
      dateOfBirth: '1979-10-13',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en', 'fr'],
      interestCodes: ['history', 'temples', 'art'],
      locationName: 'Aichi'
    }
  },
  {
    name: 'Rin Okada',
    email: 'guide-aichi-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'rabbit',
      bio: 'Anime fan and theme park regular.',
      specialty:
        'Ghibli Park in Nagakute, Legoland Japan, anime shops in Osu shopping street and retro arcades in Nagoya.',
      dateOfBirth: '2001-05-09',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en', 'ko'],
      interestCodes: ['anime', 'gaming', 'shopping'],
      locationName: 'Aichi'
    }
  },
  {
    name: 'Yuna Abe',
    email: 'guide-hyogo-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'rabbit',
      bio: 'Beef lover.',
      specialty:
        'Kobe beef teppanyaki, street food in Nankinmachi Chinatown and the sake breweries of Nada.',
      dateOfBirth: '1990-12-16',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['food', 'nightlife', 'cafes'],
      locationName: 'Hyogo'
    }
  },
  {
    name: 'Sho Ishikawa',
    email: 'guide-hyogo-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'dog',
      bio: 'Mountain lover.',
      specialty:
        'Night views from Mount Rokko and Mount Maya, hiking to Nunobiki Falls and the herb gardens.',
      dateOfBirth: '1991-07-27',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['es'],
      interestCodes: ['nature', 'hiking', 'photography'],
      locationName: 'Hyogo'
    }
  },
  {
    name: 'Rin Ogawa',
    email: 'guide-hyogo-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'crocodile',
      bio: 'Architecture fan.',
      specialty:
        "The old Western-style houses in Kitano, the Harborland waterfront and the history of Kobe's port.",
      dateOfBirth: '1992-02-10',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['history', 'art', 'shopping'],
      locationName: 'Hyogo'
    }
  },
  {
    name: 'Hayato Fujita',
    email: 'guide-hyogo-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'cat',
      bio: 'Jazz pianist.',
      specialty:
        'Live jazz clubs in Kobe, the birthplace of Japanese jazz, and bars around Sannomiya.',
      dateOfBirth: '1993-09-21',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['music', 'nightlife', 'art'],
      locationName: 'Hyogo'
    }
  },
  {
    name: 'Ema Okada',
    email: 'guide-hyogo-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'fox',
      bio: 'Onsen lover.',
      specialty:
        "Day trips to Arima Onsen, one of Japan's oldest hot springs, with local snacks along the way.",
      dateOfBirth: '1994-04-04',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['pt'],
      interestCodes: ['nature', 'sports', 'food'],
      locationName: 'Hyogo'
    }
  },
  {
    name: 'Itsuki Goto',
    email: 'guide-kanagawa-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'panda',
      bio: 'Grew up in Chinatown.',
      specialty:
        'Dumplings in Yokohama Chinatown, the Cup Noodles Museum and the Shin-Yokohama Ramen Museum.',
      dateOfBirth: '1995-11-15',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['food', 'street-food', 'shopping'],
      locationName: 'Kanagawa'
    }
  },
  {
    name: 'Hinata Hasegawa',
    email: 'guide-kanagawa-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'rabbit',
      bio: 'Night photographer.',
      specialty:
        'Minato Mirai at night, the Red Brick Warehouse, the Cosmo Clock ferris wheel and harbour bars.',
      dateOfBirth: '1996-06-26',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['es'],
      interestCodes: ['nightlife', 'music', 'photography'],
      locationName: 'Kanagawa'
    }
  },
  {
    name: 'Kota Murakami',
    email: 'guide-kanagawa-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'dog',
      bio: 'Football fan.',
      specialty: 'Yokohama F. Marinos and BayStars games with local fans, then beer in Kannai.',
      dateOfBirth: '1997-01-09',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['sports', 'nightlife', 'food'],
      locationName: 'Kanagawa'
    }
  },
  {
    name: 'Saki Kondo',
    email: 'guide-kanagawa-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'crocodile',
      bio: 'Day trip planner.',
      specialty: 'Day trips to Kamakura: the Great Buddha, Hase-dera temple and Enoshima Island.',
      dateOfBirth: '1998-08-20',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['history', 'temples', 'nature'],
      locationName: 'Kanagawa'
    }
  },
  {
    name: 'Asahi Saito',
    email: 'guide-kanagawa-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'cat',
      bio: 'Gunpla builder.',
      specialty:
        'The life-size Gundam, anime goods shops, Gunpla model kits and game arcades around Yokohama Station.',
      dateOfBirth: '1999-03-03',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['ko'],
      interestCodes: ['anime', 'gaming', 'art'],
      locationName: 'Kanagawa'
    }
  },
  {
    name: 'Tsubasa Endo',
    email: 'guide-hokkaido-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'fox',
      bio: 'Ramen and beer.',
      specialty:
        'Miso ramen alley, Genghis Khan lamb barbecue, the Sapporo Beer Museum and fresh crab at Nijo Market.',
      dateOfBirth: '1985-10-14',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['food', 'street-food', 'nightlife'],
      locationName: 'Hokkaido'
    }
  },
  {
    name: 'Honoka Aoki',
    email: 'guide-hokkaido-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'panda',
      bio: 'Snowboarder.',
      specialty:
        'Powder snow day trips to Niseko and Teine, plus the Sapporo Snow Festival in February.',
      dateOfBirth: '1986-05-25',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['sports', 'nature', 'hiking'],
      locationName: 'Hokkaido'
    }
  },
  {
    name: 'Takeru Fujii',
    email: 'guide-hokkaido-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'rabbit',
      bio: 'Hokkaido road tripper.',
      specialty: "Lavender fields in Furano, the Blue Pond in Biei and Otaru's canal.",
      dateOfBirth: '1987-12-08',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['es'],
      interestCodes: ['nature', 'photography', 'hiking'],
      locationName: 'Hokkaido'
    }
  },
  {
    name: 'Misaki Nishimura',
    email: 'guide-hokkaido-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'dog',
      bio: 'Dessert lover.',
      specialty:
        'Parfaits after dinner, Hokkaido milk soft-serve and chocolate factories like Shiroi Koibito Park.',
      dateOfBirth: '1988-07-19',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['cafes', 'food', 'shopping'],
      locationName: 'Hokkaido'
    }
  },
  {
    name: 'Ryota Fukuda',
    email: 'guide-hokkaido-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'crocodile',
      bio: 'Ainu culture student.',
      specialty: 'Ainu culture and history at the Upopoy museum, plus local jazz bars in Susukino.',
      dateOfBirth: '1989-02-02',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['ko'],
      interestCodes: ['history', 'art', 'music'],
      locationName: 'Hokkaido'
    }
  },
  {
    name: 'Kazuki Ota',
    email: 'guide-fukuoka-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'cat',
      bio: 'Yatai regular.',
      specialty: 'Yatai food stalls along the river in Nakasu, tonkotsu Hakata ramen and mentaiko.',
      dateOfBirth: '1990-09-13',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['street-food', 'food', 'nightlife'],
      locationName: 'Fukuoka'
    }
  },
  {
    name: 'Yuina Miura',
    email: 'guide-fukuoka-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'fox',
      bio: 'Fashion buyer.',
      specialty: 'Shopping in Tenjin, boutiques and cafés in Daimyo, and small art galleries.',
      dateOfBirth: '1991-04-24',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['ko'],
      interestCodes: ['shopping', 'cafes', 'art'],
      locationName: 'Fukuoka'
    }
  },
  {
    name: 'Ryusei Fujiwara',
    email: 'guide-fukuoka-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'panda',
      bio: 'Shrine and festival lover.',
      specialty:
        'Dazaifu Tenmangu shrine, Kushida Shrine and the Hakata Gion Yamakasa festival in July.',
      dateOfBirth: '1992-11-07',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['es'],
      interestCodes: ['temples', 'history', 'nature'],
      locationName: 'Fukuoka'
    }
  },
  {
    name: 'Hana Okamoto',
    email: 'guide-fukuoka-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'rabbit',
      bio: 'Beach lover.',
      specialty: 'Flowers on Nokonoshima Island, the beaches of Itoshima and cycling by the sea.',
      dateOfBirth: '1993-06-18',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['nature', 'sports', 'photography'],
      locationName: 'Fukuoka'
    }
  },
  {
    name: 'Yamato Matsuda',
    email: 'guide-fukuoka-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'dog',
      bio: 'SoftBank Hawks fan.',
      specialty: 'Baseball at the PayPay Dome, game centers and late-night karaoke.',
      dateOfBirth: '1994-01-01',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['pt'],
      interestCodes: ['sports', 'nightlife', 'gaming'],
      locationName: 'Fukuoka'
    }
  },
  {
    name: 'Aya Nakagawa',
    email: 'guide-hiroshima-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'crocodile',
      bio: 'Peace volunteer.',
      specialty:
        'The Peace Memorial Park and Museum, the Atomic Bomb Dome and the stories of survivors. I guide with care.',
      dateOfBirth: '1995-08-12',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['history', 'photography', 'art'],
      locationName: 'Hiroshima'
    }
  },
  {
    name: 'Shota Harada',
    email: 'guide-hiroshima-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'cat',
      bio: 'Okonomiyaki master.',
      specialty:
        'Hiroshima-style okonomiyaki at Okonomimura, grilled oysters and local sake in Saijo.',
      dateOfBirth: '1996-03-23',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['food', 'street-food', 'nightlife'],
      locationName: 'Hiroshima'
    }
  },
  {
    name: 'Rina Ono',
    email: 'guide-hiroshima-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'fox',
      bio: 'Island hopper.',
      specialty:
        "Miyajima's floating torii gate, the hike up Mount Misen and the island's wild deer.",
      dateOfBirth: '1997-10-06',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['es'],
      interestCodes: ['temples', 'nature', 'photography'],
      locationName: 'Hiroshima'
    }
  },
  {
    name: 'Taiga Tamura',
    email: 'guide-hiroshima-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'panda',
      bio: 'Cyclist.',
      specialty: 'Cycling the Shimanami Kaido bridges across the islands to Shikoku.',
      dateOfBirth: '1998-05-17',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['sports', 'nature', 'hiking'],
      locationName: 'Hiroshima'
    }
  },
  {
    name: 'Mana Takeuchi',
    email: 'guide-hiroshima-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'rabbit',
      bio: 'Carp fan.',
      specialty: 'Hiroshima Carp baseball games at Mazda Stadium and bars in Nagarekawa.',
      dateOfBirth: '1999-12-28',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['ko'],
      interestCodes: ['sports', 'nightlife', 'music'],
      locationName: 'Hiroshima'
    }
  },
  {
    name: 'Hiroshi Kaneko',
    email: 'guide-ishikawa-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'dog',
      bio: 'Samurai history fan.',
      specialty:
        'Kenroku-en garden, Kanazawa Castle, the Nagamachi samurai district and the Higashi Chaya geisha district.',
      dateOfBirth: '1985-07-11',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['history', 'temples', 'art'],
      locationName: 'Ishikawa'
    }
  },
  {
    name: 'Ayumi Wada',
    email: 'guide-ishikawa-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'crocodile',
      bio: 'Gold leaf artisan.',
      specialty:
        'Gold leaf workshops, Kutani pottery and the 21st Century Museum of Contemporary Art.',
      dateOfBirth: '1986-02-22',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['art', 'shopping', 'cafes'],
      locationName: 'Ishikawa'
    }
  },
  {
    name: 'Yusuke Nakajima',
    email: 'guide-ishikawa-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'cat',
      bio: 'Seafood lover.',
      specialty:
        'Seafood bowls at Omicho Market, Kaga cuisine and soft-serve covered in gold leaf.',
      dateOfBirth: '1987-09-05',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['es'],
      interestCodes: ['food', 'street-food', 'cafes'],
      locationName: 'Ishikawa'
    }
  },
  {
    name: 'Chihiro Ishida',
    email: 'guide-ishikawa-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'fox',
      bio: 'Day tripper.',
      specialty: "Shirakawa-go's thatched farmhouses and the coast of the Noto Peninsula.",
      dateOfBirth: '1988-04-16',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['nature', 'photography', 'hiking'],
      locationName: 'Ishikawa'
    }
  },
  {
    name: 'Daisuke Ueda',
    email: 'guide-ishikawa-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'panda',
      bio: 'Sake brewer.',
      specialty: 'Sake breweries and tastings, and traditional shamisen music in old tea houses.',
      dateOfBirth: '1989-11-27',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['ko'],
      interestCodes: ['history', 'nightlife', 'music'],
      locationName: 'Ishikawa'
    }
  },
  {
    name: 'Kanako Higa',
    email: 'guide-okinawa-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'rabbit',
      bio: 'Diver.',
      specialty: 'Snorkeling and diving in the Kerama Islands, white sand beaches and sea turtles.',
      dateOfBirth: '1990-06-10',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['nature', 'sports', 'photography'],
      locationName: 'Okinawa'
    }
  },
  {
    name: 'Ryo Kinjo',
    email: 'guide-okinawa-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'dog',
      bio: 'Okinawan foodie.',
      specialty:
        'Okinawan food: goya champuru, Okinawa soba, the Makishi Public Market and awamori bars on Kokusai Street.',
      dateOfBirth: '1991-01-21',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['food', 'street-food', 'nightlife'],
      locationName: 'Okinawa'
    }
  },
  {
    name: 'Natsumi Oshiro',
    email: 'guide-okinawa-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'crocodile',
      bio: 'Ryukyu history guide.',
      specialty:
        'Shuri Castle and the history of the Ryukyu Kingdom, Tsuboya pottery street and bingata dyeing.',
      dateOfBirth: '1992-08-04',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['es'],
      interestCodes: ['history', 'temples', 'art'],
      locationName: 'Okinawa'
    }
  },
  {
    name: 'Kosuke Arakaki',
    email: 'guide-okinawa-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'cat',
      bio: 'Sanshin player.',
      specialty: "Okinawan folk music with the sanshin, live min'yo bars and Eisa dance.",
      dateOfBirth: '1993-03-15',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['en'],
      interestCodes: ['music', 'nightlife', 'art'],
      locationName: 'Okinawa'
    }
  },
  {
    name: 'Miyu Tamaki',
    email: 'guide-okinawa-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'JP',
      avatarCode: 'fox',
      bio: 'Nature lover.',
      specialty:
        'Hikes in the Yanbaru forest, the Churaumi Aquarium and sunset beaches in the north of the island.',
      dateOfBirth: '1994-10-26',
      nativeLanguageCodes: ['ja'],
      learningLanguageCodes: ['pt'],
      interestCodes: ['nature', 'hiking', 'photography'],
      locationName: 'Okinawa'
    }
  },
  {
    name: 'Ji-woo Kim',
    email: 'guide-seoul-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'cat',
      bio: 'K-beauty fan and skincare nerd.',
      specialty:
        'K-beauty tour in Myeongdong and Seongsu: skincare shops, Olive Young must-buys, a personal color analysis studio and a head spa. I can help you build a skincare routine.',
      dateOfBirth: '1996-03-14',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'ja'],
      interestCodes: ['shopping', 'art', 'cafes'],
      locationName: 'Seoul'
    }
  },
  {
    name: 'Min-jun Park',
    email: 'guide-seoul-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'dog',
      bio: 'I eat my way through Seoul every weekend.',
      specialty:
        'Seoul food tour: Korean BBQ in Mapo, bindaetteok and mayak gimbap at Gwangjang Market, late-night fried chicken and beer (chimaek) and soju bars.',
      dateOfBirth: '1990-07-02',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en'],
      interestCodes: ['food', 'street-food', 'nightlife'],
      locationName: 'Seoul'
    }
  },
  {
    name: 'Seo-yeon Lee',
    email: 'guide-seoul-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'rabbit',
      bio: 'History teacher who loves hanbok.',
      specialty:
        'Royal palaces in hanbok: Gyeongbokgung and Changdeokgung with the Secret Garden, Bukchon Hanok Village and traditional tea houses in Insadong.',
      dateOfBirth: '1984-11-21',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'zh'],
      interestCodes: ['history', 'temples', 'photography'],
      locationName: 'Seoul'
    }
  },
  {
    name: 'Do-hyun Choi',
    email: 'guide-seoul-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'fox',
      bio: 'K-pop dancer and night owl.',
      specialty:
        'K-pop and Hongdae nightlife: entertainment company buildings, K-pop goods shops, busking on Hongdae street, dance classes and clubs until morning.',
      dateOfBirth: '1999-01-30',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'es'],
      interestCodes: ['music', 'nightlife', 'shopping'],
      locationName: 'Seoul'
    }
  },
  {
    name: 'Ha-eun Jung',
    email: 'guide-seoul-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'panda',
      bio: 'Caf\u00e9 hopper with a camera.',
      specialty:
        'Aesthetic caf\u00e9s and vintage shops in Seongsu-dong and Yeonnam-dong, plus a sunset walk on Namsan and a night picnic by the Han River.',
      dateOfBirth: '1997-09-08',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'fr'],
      interestCodes: ['cafes', 'vintage', 'photography'],
      locationName: 'Seoul'
    }
  },
  {
    name: 'Jun-ho Kang',
    email: 'guide-busan-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'crocodile',
      bio: 'Busan born, I know every bar by the sea.',
      specialty:
        'Busan nightlife: casino nights in Haeundae, rooftop bars with views of Gwangan Bridge, the drone light show at Gwangalli Beach and late-night pojangmacha tents.',
      dateOfBirth: '1988-05-17',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'ja'],
      interestCodes: ['nightlife', 'music', 'food'],
      locationName: 'Busan'
    }
  },
  {
    name: 'Soo-ah Yoon',
    email: 'guide-busan-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'cat',
      bio: 'Fish market regular since I was a kid.',
      specialty:
        'Seafood in Busan: live raw fish at Jagalchi Market, milmyeon and dwaeji gukbap, fish cake street food at Gukje Market and BIFF Square.',
      dateOfBirth: '1993-02-11',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en'],
      interestCodes: ['food', 'street-food', 'shopping'],
      locationName: 'Busan'
    }
  },
  {
    name: 'Ye-jin Han',
    email: 'guide-busan-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'rabbit',
      bio: 'Painter who grew up near Gamcheon.',
      specialty:
        'Colorful Gamcheon Culture Village, Huinnyeoul seaside village, Haedong Yonggungsa temple on the cliffs and photo spots along the coast.',
      dateOfBirth: '1995-08-25',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'zh'],
      interestCodes: ['art', 'photography', 'temples'],
      locationName: 'Busan'
    }
  },
  {
    name: 'Tae-yang Oh',
    email: 'guide-busan-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'dog',
      bio: 'Surfer and beach volleyball player.',
      specialty:
        'Beach days in Busan: surfing lessons at Songjeong Beach, the Haeundae Blueline Park sky capsule and coastal walks on the Igidae trail.',
      dateOfBirth: '1991-06-19',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'pt'],
      interestCodes: ['sports', 'nature', 'hiking'],
      locationName: 'Busan'
    }
  },
  {
    name: 'Eun-bi Seo',
    email: 'guide-busan-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'fox',
      bio: 'Baseball fan, loud and proud.',
      specialty:
        'Watching the Lotte Giants at Sajik Stadium like a local: cheer songs, chicken in the stands, then soju and grilled eel in Gijang.',
      dateOfBirth: '1986-10-04',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'ja'],
      interestCodes: ['sports', 'food', 'nightlife'],
      locationName: 'Busan'
    }
  },
  {
    name: 'Ha-rin Ko',
    email: 'guide-jeju-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'panda',
      bio: 'Island girl who works at a resort.',
      specialty:
        'Jeju resorts and beaches: Hyeopjae and Hamdeok beaches, beach clubs, spa days in Jungmun resort area and the best spots to watch the sunset.',
      dateOfBirth: '1994-12-01',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'zh'],
      interestCodes: ['nature', 'photography', 'cafes'],
      locationName: 'Jeju'
    }
  },
  {
    name: 'Sung-min Boo',
    email: 'guide-jeju-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'dog',
      bio: 'Volcano hiker and trail runner.',
      specialty:
        'Hiking Jeju: sunrise at Seongsan Ilchulbong, the Hallasan summit trail, Olle trail walks along the coast and lava tubes at Manjanggul.',
      dateOfBirth: '1982-04-09',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'de'],
      interestCodes: ['hiking', 'nature', 'sports'],
      locationName: 'Jeju'
    }
  },
  {
    name: 'Ji-ah Moon',
    email: 'guide-jeju-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'cat',
      bio: 'Daughter of a haenyeo diver.',
      specialty:
        'Haenyeo culture: meet the women free divers, eat their abalone porridge and sea urchin, visit the Haenyeo Museum and learn about Jeju shamanism.',
      dateOfBirth: '1989-07-23',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'ja'],
      interestCodes: ['history', 'food', 'nature'],
      locationName: 'Jeju'
    }
  },
  {
    name: 'Woo-jin Yang',
    email: 'guide-jeju-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'fox',
      bio: 'Tangerine farmer and caf\u00e9 owner.',
      specialty:
        "Jeju tangerine farm picking, black pork BBQ, green tea fields at O'sulloc and hidden caf\u00e9s with ocean views on the east coast.",
      dateOfBirth: '1987-01-15',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en'],
      interestCodes: ['food', 'cafes', 'nature'],
      locationName: 'Jeju'
    }
  },
  {
    name: 'Na-yeon Kang',
    email: 'guide-jeju-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'rabbit',
      bio: 'Diving instructor.',
      specialty:
        'Scuba diving and snorkeling around Seogwipo and Munseom Island, kayaking at Soesokkak and waterfalls like Jeongbang and Cheonjiyeon.',
      dateOfBirth: '1998-03-28',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'es'],
      interestCodes: ['sports', 'nature', 'photography'],
      locationName: 'Jeju'
    }
  },
  {
    name: 'Jae-won Lee',
    email: 'guide-gyeongbuk-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'dog',
      bio: 'Gyeongju guide, Silla dynasty nerd.',
      specialty:
        'Ancient Gyeongju, capital of the Silla kingdom: Bulguksa Temple and Seokguram Grotto, royal tombs at Daereungwon and Cheomseongdae observatory.',
      dateOfBirth: '1978-09-12',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'ja'],
      interestCodes: ['history', 'temples', 'photography'],
      locationName: 'Gyeongbuk'
    }
  },
  {
    name: 'So-yoon Kim',
    email: 'guide-gyeongbuk-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'cat',
      bio: 'Hanok lover and calligraphy teacher.',
      specialty:
        'Traditional villages: Andong Hahoe Folk Village, mask dance performances, hanok stays and Andong jjimdak and soju tasting.',
      dateOfBirth: '1985-05-06',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'zh'],
      interestCodes: ['history', 'art', 'food'],
      locationName: 'Gyeongbuk'
    }
  },
  {
    name: 'Hyun-woo Park',
    email: 'guide-gyeongbuk-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'crocodile',
      bio: 'Cyclist who lives near Bomun Lake.',
      specialty:
        'Cycling around Gyeongju: Bomun Lake, cherry blossoms in spring, Woljeonggyo bridge and Donggung Palace lit up at night.',
      dateOfBirth: '1992-03-31',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en'],
      interestCodes: ['sports', 'nature', 'photography'],
      locationName: 'Gyeongbuk'
    }
  },
  {
    name: 'Yu-na Choi',
    email: 'guide-gyeongbuk-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'panda',
      bio: 'Temple stay host.',
      specialty:
        "Temple stays in Gyeongbuk: meditation, tea ceremony and monks' vegetarian food, plus the cliffs and beaches of the east coast at Pohang.",
      dateOfBirth: '1980-08-18',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'fr'],
      interestCodes: ['temples', 'nature', 'food'],
      locationName: 'Gyeongbuk'
    }
  },
  {
    name: 'Min-seok Jang',
    email: 'guide-gyeongbuk-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'fox',
      bio: 'Hwangnidan-gil caf\u00e9 owner.',
      specialty:
        'Hwangnidan-gil in Gyeongju: hanok caf\u00e9s, bakeries with Gyeongju bread, small craft shops and night photos of the old town.',
      dateOfBirth: '1996-11-27',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'ja'],
      interestCodes: ['cafes', 'shopping', 'photography'],
      locationName: 'Gyeongbuk'
    }
  },
  {
    name: 'Ji-hoon Shin',
    email: 'guide-gyeonggi-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'dog',
      bio: 'History buff from Suwon.',
      specialty:
        'Suwon Hwaseong Fortress walk, archery experience, Suwon galbi for dinner and the Korean Folk Village in Yongin.',
      dateOfBirth: '1983-02-22',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'zh'],
      interestCodes: ['history', 'food', 'photography'],
      locationName: 'Gyeonggi'
    }
  },
  {
    name: 'Chae-won Bae',
    email: 'guide-gyeonggi-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'rabbit',
      bio: 'Theme park and roller coaster addict.',
      specialty:
        'Everland and the Caribbean Bay water park in Yongin: which rides to do first, the panda world and how to skip the longest lines.',
      dateOfBirth: '2000-06-10',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'ja'],
      interestCodes: ['sports', 'photography', 'shopping'],
      locationName: 'Gyeonggi'
    }
  },
  {
    name: 'Sang-hoon Kwon',
    email: 'guide-gyeonggi-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'crocodile',
      bio: 'Former soldier, now a tour guide.',
      specialty:
        'DMZ tours from Paju: the Third Tunnel, Dora Observatory, Imjingak and what life near the border is like today.',
      dateOfBirth: '1976-12-05',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'de'],
      interestCodes: ['history', 'nature', 'photography'],
      locationName: 'Gyeonggi'
    }
  },
  {
    name: 'Hye-jin Lim',
    email: 'guide-gyeonggi-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'cat',
      bio: 'Weekend glamper.',
      specialty:
        'Nature trips near Seoul: Nami Island, Gapyeong glamping, the Garden of Morning Calm and the Petite France village.',
      dateOfBirth: '1993-10-14',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'es'],
      interestCodes: ['nature', 'hiking', 'cafes'],
      locationName: 'Gyeonggi'
    }
  },
  {
    name: 'Dong-hyun Yoo',
    email: 'guide-gyeonggi-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'fox',
      bio: 'Gamer and esports fan.',
      specialty:
        "Gaming in Pangyo, Korea's tech valley: PC bangs, esports caf\u00e9s, game company museums and Nexon Computer Museum vibes.",
      dateOfBirth: '1998-04-03',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'ja'],
      interestCodes: ['gaming', 'anime', 'food'],
      locationName: 'Gyeonggi'
    }
  },
  {
    name: 'Soo-bin Noh',
    email: 'guide-incheon-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'panda',
      bio: 'I live next to Chinatown.',
      specialty:
        'Incheon Chinatown and jajangmyeon, the Fairy Tale Village of Songwol-dong and the old Japanese-era streets of Jung-gu.',
      dateOfBirth: '1991-09-09',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'zh'],
      interestCodes: ['food', 'history', 'street-food'],
      locationName: 'Incheon'
    }
  },
  {
    name: 'Kyung-ho Jeon',
    email: 'guide-incheon-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'dog',
      bio: 'Islands and fresh seafood.',
      specialty:
        'Island trips from Incheon: Wolmido, Eurwangni Beach, Muuido and grilled clams by the sea. Perfect for a long layover.',
      dateOfBirth: '1984-07-28',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'ja'],
      interestCodes: ['nature', 'food', 'hiking'],
      locationName: 'Incheon'
    }
  },
  {
    name: 'Ga-eun Song',
    email: 'guide-incheon-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'rabbit',
      bio: 'Urban planner who loves Songdo.',
      specialty:
        'Songdo Central Park: water taxis, modern architecture, shopping at outlets and rooftop bars with skyline views.',
      dateOfBirth: '1995-01-19',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'fr'],
      interestCodes: ['art', 'shopping', 'nightlife'],
      locationName: 'Incheon'
    }
  },
  {
    name: 'Tae-hoon Ahn',
    email: 'guide-incheon-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'crocodile',
      bio: 'Ex-airline crew, layover expert.',
      specialty:
        'Layover tours from Incheon Airport: free transit tours, airport spa and capsule hotels, and the fastest way to Seoul and back.',
      dateOfBirth: '1987-11-11',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en', 'es'],
      interestCodes: ['shopping', 'food', 'cafes'],
      locationName: 'Incheon'
    }
  },
  {
    name: 'Bo-ra Hwang',
    email: 'guide-incheon-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'KR',
      avatarCode: 'cat',
      bio: 'Painter with a studio in Incheon.',
      specialty:
        'Art and markets in Incheon: Art Platform, the Sinpo Market dakgangjeong (sweet fried chicken) and street art in old Jung-gu.',
      dateOfBirth: '1999-05-24',
      nativeLanguageCodes: ['ko'],
      learningLanguageCodes: ['en'],
      interestCodes: ['art', 'street-food', 'vintage'],
      locationName: 'Incheon'
    }
  },
  {
    name: 'Gabriel Souza',
    email: 'guide-rio-de-janeiro-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'panda',
      bio: 'Samba dancer.',
      specialty:
        'Samba nights in Lapa, street parties at Pedra do Sal and Carnival blocos. I can teach you basic samba steps.',
      dateOfBirth: '1995-05-09',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['en'],
      interestCodes: ['nightlife', 'music', 'food'],
      locationName: 'Rio de Janeiro'
    }
  },
  {
    name: 'Beatriz Oliveira',
    email: 'guide-rio-de-janeiro-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'rabbit',
      bio: 'Hiking guide.',
      specialty:
        'Hiking Pedra da Gávea and Dois Irmãos, waterfalls in the Tijuca Forest and sunrise at Sugarloaf Mountain.',
      dateOfBirth: '1996-12-20',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['nature', 'hiking', 'photography'],
      locationName: 'Rio de Janeiro'
    }
  },
  {
    name: 'Lucas Pereira',
    email: 'guide-rio-de-janeiro-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'dog',
      bio: 'Surfer and football fan.',
      specialty:
        'Surfing at Arpoador, beach volleyball in Ipanema and Flamengo games at the Maracanã.',
      dateOfBirth: '1997-07-03',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['es'],
      interestCodes: ['sports', 'nature', 'nightlife'],
      locationName: 'Rio de Janeiro'
    }
  },
  {
    name: 'Mariana Costa',
    email: 'guide-rio-de-janeiro-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'crocodile',
      bio: 'Art student.',
      specialty:
        "Santa Teresa's artists, the Selarón Steps, the Museum of Tomorrow and the colonial downtown.",
      dateOfBirth: '1998-02-14',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['art', 'history', 'photography'],
      locationName: 'Rio de Janeiro'
    }
  },
  {
    name: 'Rafael Santos',
    email: 'guide-rio-de-janeiro-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'cat',
      bio: 'Boteco regular.',
      specialty:
        'Botecos with pastel and caipirinhas, feijoada on Saturdays and açaí on the beach.',
      dateOfBirth: '1999-09-25',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['en'],
      interestCodes: ['street-food', 'food', 'cafes'],
      locationName: 'Rio de Janeiro'
    }
  },
  {
    name: 'Fernanda Lima',
    email: 'guide-sao-paulo-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'fox',
      bio: 'Chef.',
      specialty:
        'Mortadella sandwiches at the Mercado Municipal, Japanese food in Liberdade and the best pizza outside Italy.',
      dateOfBirth: '1985-04-08',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['en'],
      interestCodes: ['food', 'street-food', 'cafes'],
      locationName: 'São Paulo'
    }
  },
  {
    name: 'Thiago Almeida',
    email: 'guide-sao-paulo-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'panda',
      bio: 'Otaku from Liberdade.',
      specialty:
        'Liberdade, the largest Japanese community outside Japan: anime shops, the weekend street fair and Japanese festivals.',
      dateOfBirth: '1986-11-19',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['anime', 'gaming', 'shopping'],
      locationName: 'São Paulo'
    }
  },
  {
    name: 'Juliana Rocha',
    email: 'guide-sao-paulo-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'rabbit',
      bio: 'Street art photographer.',
      specialty:
        'The graffiti of Beco do Batman, museums on Avenida Paulista like MASP and bars in Vila Madalena.',
      dateOfBirth: '1987-06-02',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['es'],
      interestCodes: ['art', 'music', 'nightlife'],
      locationName: 'São Paulo'
    }
  },
  {
    name: 'Pedro Carvalho',
    email: 'guide-sao-paulo-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'dog',
      bio: 'Corinthians fan.',
      specialty: "Football matches, the Football Museum at Pacaembu and the city's huge bar scene.",
      dateOfBirth: '1988-01-13',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['en'],
      interestCodes: ['sports', 'nightlife', 'food'],
      locationName: 'São Paulo'
    }
  },
  {
    name: 'Camila Ribeiro',
    email: 'guide-sao-paulo-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'crocodile',
      bio: 'Fashion designer.',
      specialty:
        'Rua Oscar Freire, vintage shops, design stores and specialty coffee in Pinheiros.',
      dateOfBirth: '1989-08-24',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['vintage', 'shopping', 'cafes'],
      locationName: 'São Paulo'
    }
  },
  {
    name: 'Matheus Martins',
    email: 'guide-florianopolis-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'cat',
      bio: 'Surfer.',
      specialty:
        'Surfing at Joaquina and Praia Mole, sandboarding on the dunes and trails to hidden beaches.',
      dateOfBirth: '1990-03-07',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['en'],
      interestCodes: ['sports', 'nature', 'hiking'],
      locationName: 'Florianópolis'
    }
  },
  {
    name: 'Larissa Barbosa',
    email: 'guide-florianopolis-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'fox',
      bio: "Oyster farmer's daughter.",
      specialty:
        'Fresh oysters in Ribeirão da Ilha, seafood by the Lagoa and beach bars in Jurerê.',
      dateOfBirth: '1991-10-18',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['es'],
      interestCodes: ['food', 'street-food', 'nightlife'],
      locationName: 'Florianópolis'
    }
  },
  {
    name: 'Vinícius Gomes',
    email: 'guide-florianopolis-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'panda',
      bio: 'Photographer.',
      specialty:
        'The Lagoinha do Leste trail, sunset at Lagoa da Conceição and whale watching in winter.',
      dateOfBirth: '1992-05-01',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['en'],
      interestCodes: ['nature', 'photography', 'hiking'],
      locationName: 'Florianópolis'
    }
  },
  {
    name: 'Ana Clara Dias',
    email: 'guide-florianopolis-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'rabbit',
      bio: 'Azorean heritage fan.',
      specialty:
        'The Azorean village of Santo Antônio de Lisboa, lace makers and the historic downtown.',
      dateOfBirth: '1993-12-12',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['history', 'art', 'cafes'],
      locationName: 'Florianópolis'
    }
  },
  {
    name: 'Gustavo Teixeira',
    email: 'guide-florianopolis-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'dog',
      bio: 'DJ and kitesurfer.',
      specialty: 'Beach parties, electronic music clubs and kitesurfing lessons on the lagoon.',
      dateOfBirth: '1994-07-23',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['nightlife', 'music', 'sports'],
      locationName: 'Florianópolis'
    }
  },
  {
    name: 'Letícia Moreira',
    email: 'guide-foz-do-iguacu-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'crocodile',
      bio: 'Park guide.',
      specialty:
        "Iguaçu Falls from both the Brazilian and Argentine sides, the Devil's Throat and boat rides under the falls.",
      dateOfBirth: '1995-02-06',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['en'],
      interestCodes: ['nature', 'photography', 'hiking'],
      locationName: 'Foz do Iguaçu'
    }
  },
  {
    name: 'Rodrigo Cardoso',
    email: 'guide-foz-do-iguacu-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'cat',
      bio: 'Engineer.',
      specialty:
        'Tours of the Itaipu Dam and the Triple Frontier, where Brazil, Argentina and Paraguay meet.',
      dateOfBirth: '1996-09-17',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['es'],
      interestCodes: ['history', 'nature', 'photography'],
      locationName: 'Foz do Iguaçu'
    }
  },
  {
    name: 'Isabela Nunes',
    email: 'guide-foz-do-iguacu-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'fox',
      bio: 'Bird lover.',
      specialty: 'Parque das Aves with toucans and macaws, plus butterfly spotting near the falls.',
      dateOfBirth: '1997-04-28',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['en'],
      interestCodes: ['nature', 'photography', 'art'],
      locationName: 'Foz do Iguaçu'
    }
  },
  {
    name: 'Felipe Ramos',
    email: 'guide-foz-do-iguacu-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'panda',
      bio: 'Border shopper.',
      specialty:
        'Shopping in Ciudad del Este, Argentine steakhouses in Puerto Iguazú and local churrascarias.',
      dateOfBirth: '1998-11-11',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['es'],
      interestCodes: ['shopping', 'food', 'nightlife'],
      locationName: 'Foz do Iguaçu'
    }
  },
  {
    name: 'Carolina Freitas',
    email: 'guide-foz-do-iguacu-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'rabbit',
      bio: 'Culture lover.',
      specialty: "The Buddhist temple and the mosque of Foz, showing the city's many communities.",
      dateOfBirth: '1999-06-22',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['temples', 'art', 'history'],
      locationName: 'Foz do Iguaçu'
    }
  },
  {
    name: 'Eduardo Mendes',
    email: 'guide-belo-horizonte-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'dog',
      bio: 'Boteco judge.',
      specialty:
        'Mineiro food: pão de queijo, feijão tropeiro and the Mercado Central, in the boteco capital of Brazil.',
      dateOfBirth: '1985-01-05',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['en'],
      interestCodes: ['food', 'street-food', 'nightlife'],
      locationName: 'Belo Horizonte'
    }
  },
  {
    name: 'Gabriela Castro',
    email: 'guide-belo-horizonte-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'crocodile',
      bio: 'Museum guide.',
      specialty:
        "Inhotim, a giant open-air contemporary art museum, and Niemeyer's buildings in Pampulha.",
      dateOfBirth: '1986-08-16',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['es'],
      interestCodes: ['art', 'history', 'photography'],
      locationName: 'Belo Horizonte'
    }
  },
  {
    name: 'Henrique Araújo',
    email: 'guide-belo-horizonte-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'cat',
      bio: 'Baroque fan.',
      specialty: 'Day trips to Ouro Preto, its baroque churches and old gold mines.',
      dateOfBirth: '1987-03-27',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['en'],
      interestCodes: ['history', 'temples', 'photography'],
      locationName: 'Belo Horizonte'
    }
  },
  {
    name: 'Natália Pinto',
    email: 'guide-belo-horizonte-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'fox',
      bio: 'Musician.',
      specialty: 'The history of Clube da Esquina, live music bars and cafés in Savassi.',
      dateOfBirth: '1988-10-10',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['music', 'nightlife', 'cafes'],
      locationName: 'Belo Horizonte'
    }
  },
  {
    name: 'André Correia',
    email: 'guide-belo-horizonte-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'panda',
      bio: 'Climber.',
      specialty: 'Waterfalls in Serra do Cipó and rock climbing near the city.',
      dateOfBirth: '1989-05-21',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['nature', 'hiking', 'sports'],
      locationName: 'Belo Horizonte'
    }
  },
  {
    name: 'Joana Batista',
    email: 'guide-salvador-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'rabbit',
      bio: 'Capoeira teacher.',
      specialty: 'Capoeira classes, Afro-Brazilian drumming like Olodum and the history of Bahia.',
      dateOfBirth: '1990-12-04',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['en'],
      interestCodes: ['music', 'art', 'history'],
      locationName: 'Salvador'
    }
  },
  {
    name: 'Caio Monteiro',
    email: 'guide-salvador-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'dog',
      bio: 'Acarajé lover.',
      specialty: 'Bahian food: acarajé, moqueca and tapioca from street vendors.',
      dateOfBirth: '1991-07-15',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['es'],
      interestCodes: ['food', 'street-food', 'cafes'],
      locationName: 'Salvador'
    }
  },
  {
    name: 'Patrícia Lopes',
    email: 'guide-salvador-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'crocodile',
      bio: 'Historian.',
      specialty:
        "Pelourinho's colorful colonial streets, the São Francisco Church and Candomblé culture.",
      dateOfBirth: '1992-02-26',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['history', 'photography', 'temples'],
      locationName: 'Salvador'
    }
  },
  {
    name: 'Marcelo Cunha',
    email: 'guide-salvador-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'cat',
      bio: 'Carnival lover.',
      specialty:
        "Salvador's Carnival with the trios elétricos, plus axé and pagode parties all year.",
      dateOfBirth: '1993-09-09',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['en'],
      interestCodes: ['nightlife', 'music', 'sports'],
      locationName: 'Salvador'
    }
  },
  {
    name: 'Renata Farias',
    email: 'guide-salvador-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'fox',
      bio: 'Beach guide.',
      specialty: 'Porto da Barra beach, Praia do Forte and island trips to Morro de São Paulo.',
      dateOfBirth: '1994-04-20',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['nature', 'sports', 'photography'],
      locationName: 'Salvador'
    }
  },
  {
    name: 'Igor Vasconcelos',
    email: 'guide-recife-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'panda',
      bio: 'Frevo dancer.',
      specialty: 'Frevo and maracatu, bars in Recife Antigo and the Carnival in Olinda.',
      dateOfBirth: '1995-11-03',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['en'],
      interestCodes: ['music', 'nightlife', 'art'],
      locationName: 'Recife'
    }
  },
  {
    name: 'Bianca Melo',
    email: 'guide-recife-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'rabbit',
      bio: 'Olinda local.',
      specialty: "Olinda's colonial hills, colorful houses, churches and artist studios.",
      dateOfBirth: '1996-06-14',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['es'],
      interestCodes: ['history', 'art', 'photography'],
      locationName: 'Recife'
    }
  },
  {
    name: 'Paulo Cavalcanti',
    email: 'guide-recife-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'dog',
      bio: 'Cook.',
      specialty: 'Bolo de rolo, tapioca, crab and seafood by the beach in Boa Viagem.',
      dateOfBirth: '1997-01-25',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['en'],
      interestCodes: ['food', 'street-food', 'cafes'],
      locationName: 'Recife'
    }
  },
  {
    name: 'Luana Siqueira',
    email: 'guide-recife-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'crocodile',
      bio: 'Snorkeler.',
      specialty: 'The natural pools of Porto de Galinhas and day trips to Carneiros beach.',
      dateOfBirth: '1998-08-08',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['nature', 'sports', 'photography'],
      locationName: 'Recife'
    }
  },
  {
    name: 'Victor Azevedo',
    email: 'guide-recife-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'cat',
      bio: 'Ceramics lover.',
      specialty: "Francisco Brennand's ceramic workshop and the Paço do Frevo museum.",
      dateOfBirth: '1999-03-19',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['art', 'history', 'shopping'],
      locationName: 'Recife'
    }
  },
  {
    name: 'Ana Beatriz Tavares',
    email: 'guide-manaus-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'fox',
      bio: 'Amazon guide.',
      specialty: 'Jungle tours, the Meeting of the Waters and pink river dolphins.',
      dateOfBirth: '1985-10-02',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['en'],
      interestCodes: ['nature', 'photography', 'hiking'],
      locationName: 'Manaus'
    }
  },
  {
    name: 'Raimundo Brito',
    email: 'guide-manaus-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'panda',
      bio: 'Fish market regular.',
      specialty: 'Amazon fish like tambaqui, tacacá soup and the Adolpho Lisboa Market.',
      dateOfBirth: '1986-05-13',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['es'],
      interestCodes: ['food', 'street-food', 'shopping'],
      locationName: 'Manaus'
    }
  },
  {
    name: 'Francisca Queiroz',
    email: 'guide-manaus-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'rabbit',
      bio: 'Opera singer.',
      specialty: 'The Amazon Theatre opera house and the history of the rubber boom.',
      dateOfBirth: '1987-12-24',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['en'],
      interestCodes: ['history', 'music', 'art'],
      locationName: 'Manaus'
    }
  },
  {
    name: 'Jefferson Moura',
    email: 'guide-manaus-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'dog',
      bio: 'Kayaker.',
      specialty: 'Kayaking in the flooded forest, river beaches and the Anavilhanas islands.',
      dateOfBirth: '1988-07-07',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['nature', 'sports', 'hiking'],
      locationName: 'Manaus'
    }
  },
  {
    name: 'Daniela Reis',
    email: 'guide-manaus-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'BR',
      avatarCode: 'crocodile',
      bio: 'Indigenous culture student.',
      specialty: 'Indigenous crafts, local museums and community-based tourism along the river.',
      dateOfBirth: '1989-02-18',
      nativeLanguageCodes: ['pt'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['art', 'history', 'nature'],
      locationName: 'Manaus'
    }
  },
  {
    name: 'José Hernández',
    email: 'guide-mexico-city-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'cat',
      bio: 'Taco hunter.',
      specialty:
        'Tacos al pastor, tlacoyos and street food in Centro and Roma, plus mezcal bars at night.',
      dateOfBirth: '1990-09-01',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['en'],
      interestCodes: ['street-food', 'food', 'nightlife'],
      locationName: 'Mexico City'
    }
  },
  {
    name: 'Valeria López',
    email: 'guide-mexico-city-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'fox',
      bio: 'Art historian.',
      specialty:
        "Frida Kahlo's Casa Azul, Diego Rivera's murals, the Anthropology Museum and the Teotihuacan pyramids.",
      dateOfBirth: '1991-04-12',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['art', 'history', 'photography'],
      locationName: 'Mexico City'
    }
  },
  {
    name: 'Carlos Martínez',
    email: 'guide-mexico-city-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'panda',
      bio: 'Lucha libre fan.',
      specialty:
        'Lucha libre at Arena México, football at Estadio Azteca and mariachis in Plaza Garibaldi.',
      dateOfBirth: '1992-11-23',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['en'],
      interestCodes: ['sports', 'nightlife', 'music'],
      locationName: 'Mexico City'
    }
  },
  {
    name: 'Fernanda González',
    email: 'guide-mexico-city-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'rabbit',
      bio: 'Designer.',
      specialty:
        'Cafés in Roma and Condesa, vintage stores, design markets and the La Lagunilla flea market.',
      dateOfBirth: '1993-06-06',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['vintage', 'shopping', 'cafes'],
      locationName: 'Mexico City'
    }
  },
  {
    name: 'Andrés Torres',
    email: 'guide-mexico-city-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'dog',
      bio: 'Gamer and anime fan.',
      specialty: 'Anime and manga shops, retro video game markets and cosplay events.',
      dateOfBirth: '1994-01-17',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['ko'],
      interestCodes: ['anime', 'gaming', 'shopping'],
      locationName: 'Mexico City'
    }
  },
  {
    name: 'Alejandro Flores',
    email: 'guide-guadalajara-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'crocodile',
      bio: 'Mariachi musician.',
      specialty:
        'Mariachi music in the Plaza de los Mariachis and the International Mariachi Festival.',
      dateOfBirth: '1995-08-28',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['en'],
      interestCodes: ['music', 'nightlife', 'history'],
      locationName: 'Guadalajara'
    }
  },
  {
    name: 'Daniela Rivera',
    email: 'guide-guadalajara-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'cat',
      bio: 'Foodie.',
      specialty: 'Tortas ahogadas, birria and tejuino from street vendors.',
      dateOfBirth: '1996-03-11',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['pt'],
      interestCodes: ['food', 'street-food', 'cafes'],
      locationName: 'Guadalajara'
    }
  },
  {
    name: 'Miguel Sánchez',
    email: 'guide-guadalajara-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'fox',
      bio: 'Tequila expert.',
      specialty: 'Day trips to the town of Tequila: agave fields, distillery tours and tastings.',
      dateOfBirth: '1997-10-22',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['en'],
      interestCodes: ['history', 'photography', 'nightlife'],
      locationName: 'Guadalajara'
    }
  },
  {
    name: 'Paola Gómez',
    email: 'guide-guadalajara-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'panda',
      bio: 'Craft lover.',
      specialty: "Crafts and galleries in Tlaquepaque and Orozco's murals at the Hospicio Cabañas.",
      dateOfBirth: '1998-05-05',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['art', 'shopping', 'history'],
      locationName: 'Guadalajara'
    }
  },
  {
    name: 'Ricardo Díaz',
    email: 'guide-guadalajara-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'rabbit',
      bio: 'Chivas fan.',
      specialty: 'Chivas football games and hikes around Lake Chapala.',
      dateOfBirth: '1999-12-16',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['sports', 'nature', 'hiking'],
      locationName: 'Guadalajara'
    }
  },
  {
    name: 'Lucía Cruz',
    email: 'guide-oaxaca-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'dog',
      bio: 'Cooking class host.',
      specialty:
        'Oaxacan cooking classes, the seven moles, tlayudas and hot chocolate at the 20 de Noviembre market.',
      dateOfBirth: '1985-07-27',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['en'],
      interestCodes: ['food', 'street-food', 'cafes'],
      locationName: 'Oaxaca'
    }
  },
  {
    name: 'Juan Morales',
    email: 'guide-oaxaca-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'crocodile',
      bio: "Mezcal maker's son.",
      specialty: 'Mezcal tastings at small family palenques and the best mezcal bars in the city.',
      dateOfBirth: '1986-02-10',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['nightlife', 'food', 'history'],
      locationName: 'Oaxaca'
    }
  },
  {
    name: 'Ximena Reyes',
    email: 'guide-oaxaca-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'cat',
      bio: 'Textile artist.',
      specialty: 'Zapotec weaving in Teotitlán, alebrije workshops and black pottery.',
      dateOfBirth: '1987-09-21',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['en'],
      interestCodes: ['art', 'shopping', 'vintage'],
      locationName: 'Oaxaca'
    }
  },
  {
    name: 'Emilio Jiménez',
    email: 'guide-oaxaca-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'fox',
      bio: 'Archaeology student.',
      specialty:
        'The ruins of Monte Albán and Mitla, Santo Domingo church and Day of the Dead traditions.',
      dateOfBirth: '1988-04-04',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['history', 'temples', 'photography'],
      locationName: 'Oaxaca'
    }
  },
  {
    name: 'Regina Vargas',
    email: 'guide-oaxaca-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'panda',
      bio: 'Hiker.',
      specialty:
        'The petrified waterfalls of Hierve el Agua and mountain villages in the Sierra Norte.',
      dateOfBirth: '1989-11-15',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['pt'],
      interestCodes: ['nature', 'hiking', 'photography'],
      locationName: 'Oaxaca'
    }
  },
  {
    name: 'Sebastián Castillo',
    email: 'guide-san-miguel-de-allende-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'rabbit',
      bio: 'Painter.',
      specialty: 'Art galleries, the Fábrica La Aurora design center and painting workshops.',
      dateOfBirth: '1990-06-26',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['en'],
      interestCodes: ['art', 'shopping', 'photography'],
      locationName: 'San Miguel de Allende'
    }
  },
  {
    name: 'Mariana Ortiz',
    email: 'guide-san-miguel-de-allende-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'dog',
      bio: 'Local guide.',
      specialty:
        'The pink Parroquia church, colonial streets and the festivals that happen all year.',
      dateOfBirth: '1991-01-09',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['history', 'temples', 'photography'],
      locationName: 'San Miguel de Allende'
    }
  },
  {
    name: 'Diego Ruiz',
    email: 'guide-san-miguel-de-allende-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'crocodile',
      bio: 'Rooftop bar lover.',
      specialty: 'Rooftop bars with views, local wineries and traditional cantinas.',
      dateOfBirth: '1992-08-20',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['en'],
      interestCodes: ['food', 'nightlife', 'cafes'],
      locationName: 'San Miguel de Allende'
    }
  },
  {
    name: 'Andrea Mendoza',
    email: 'guide-san-miguel-de-allende-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'cat',
      bio: 'Hot spring lover.',
      specialty:
        'Hot springs like La Gruta, horseback riding and hot air balloon rides at sunrise.',
      dateOfBirth: '1993-03-03',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['de'],
      interestCodes: ['nature', 'sports', 'hiking'],
      locationName: 'San Miguel de Allende'
    }
  },
  {
    name: 'Pablo Herrera',
    email: 'guide-san-miguel-de-allende-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'fox',
      bio: 'Musician.',
      specialty: 'Live music, the chamber music festival and the Bellas Artes cultural center.',
      dateOfBirth: '1994-10-14',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['music', 'art', 'history'],
      locationName: 'San Miguel de Allende'
    }
  },
  {
    name: 'Gabriela Aguilar',
    email: 'guide-puebla-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'panda',
      bio: 'Mole poblano expert.',
      specialty: 'Mole poblano, chiles en nogada, cemitas and the street of traditional sweets.',
      dateOfBirth: '1995-05-25',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['en'],
      interestCodes: ['food', 'street-food', 'cafes'],
      locationName: 'Puebla'
    }
  },
  {
    name: 'Luis Medina',
    email: 'guide-puebla-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'rabbit',
      bio: 'Church lover.',
      specialty:
        "Puebla's baroque churches, the Rosary Chapel and Cholula's pyramid with a church on top.",
      dateOfBirth: '1996-12-08',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['history', 'temples', 'photography'],
      locationName: 'Puebla'
    }
  },
  {
    name: 'Carmen Romero',
    email: 'guide-puebla-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'dog',
      bio: 'Talavera painter.',
      specialty:
        'Talavera pottery workshops, the Barrio del Artista and the Los Sapos antique market.',
      dateOfBirth: '1997-07-19',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['en'],
      interestCodes: ['art', 'shopping', 'vintage'],
      locationName: 'Puebla'
    }
  },
  {
    name: 'Santiago Navarro',
    email: 'guide-puebla-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'crocodile',
      bio: 'Volcano fan.',
      specialty: 'Views of the Popocatépetl volcano and hikes on La Malinche.',
      dateOfBirth: '1998-02-02',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['pt'],
      interestCodes: ['nature', 'hiking', 'photography'],
      locationName: 'Puebla'
    }
  },
  {
    name: 'Isabel Guerrero',
    email: 'guide-puebla-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'cat',
      bio: 'Student in Cholula.',
      specialty: "Cholula's student bars, live music and craft beer.",
      dateOfBirth: '1999-09-13',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['ko'],
      interestCodes: ['nightlife', 'music', 'food'],
      locationName: 'Puebla'
    }
  },
  {
    name: 'Eduardo Vázquez',
    email: 'guide-cancun-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'fox',
      bio: 'Dive instructor.',
      specialty: 'Snorkeling and diving: the MUSA underwater museum, Isla Mujeres and cenotes.',
      dateOfBirth: '1985-04-24',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['en'],
      interestCodes: ['nature', 'sports', 'photography'],
      locationName: 'Cancún'
    }
  },
  {
    name: 'Alejandra Rojas',
    email: 'guide-cancun-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'panda',
      bio: 'Party planner.',
      specialty: 'Nightlife in the Hotel Zone, beach clubs and live music.',
      dateOfBirth: '1986-11-07',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['nightlife', 'music', 'food'],
      locationName: 'Cancún'
    }
  },
  {
    name: 'Jorge Peña',
    email: 'guide-cancun-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'rabbit',
      bio: 'Maya history guide.',
      specialty: 'Day trips to Chichén Itzá and the ruins of Tulum by the sea.',
      dateOfBirth: '1987-06-18',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['en'],
      interestCodes: ['history', 'temples', 'photography'],
      locationName: 'Cancún'
    }
  },
  {
    name: 'Paulina Ríos',
    email: 'guide-cancun-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'dog',
      bio: 'Eco tour guide.',
      specialty:
        'Swimming in cenotes, swimming with whale sharks in summer and trips to Holbox Island.',
      dateOfBirth: '1988-01-01',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['nature', 'hiking', 'photography'],
      locationName: 'Cancún'
    }
  },
  {
    name: 'Héctor Cervantes',
    email: 'guide-cancun-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'crocodile',
      bio: 'Local market fan.',
      specialty:
        'Mercado 28, marquesitas, cochinita pibil tacos and the downtown spots locals love.',
      dateOfBirth: '1989-08-12',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['en'],
      interestCodes: ['food', 'street-food', 'shopping'],
      locationName: 'Cancún'
    }
  },
  {
    name: 'Rosa Chan',
    email: 'guide-merida-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'cat',
      bio: 'Yucatecan cook.',
      specialty:
        'Yucatecan food: cochinita pibil, panuchos and sopa de lima at the Lucas de Gálvez market.',
      dateOfBirth: '1990-03-23',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['en'],
      interestCodes: ['food', 'street-food', 'cafes'],
      locationName: 'Mérida'
    }
  },
  {
    name: 'Manuel Pech',
    email: 'guide-merida-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'fox',
      bio: 'Maya heritage guide.',
      specialty: 'The Uxmal ruins, Maya villages and the mansions of Paseo de Montejo.',
      dateOfBirth: '1991-10-06',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['history', 'temples', 'photography'],
      locationName: 'Mérida'
    }
  },
  {
    name: 'Elena Canul',
    email: 'guide-merida-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'panda',
      bio: 'Cenote explorer.',
      specialty: 'Cenotes around Cuzamá and Homún, and the pink flamingos of Celestún.',
      dateOfBirth: '1992-05-17',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['en'],
      interestCodes: ['nature', 'hiking', 'photography'],
      locationName: 'Mérida'
    }
  },
  {
    name: 'Arturo Cetina',
    email: 'guide-merida-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'rabbit',
      bio: 'Trova singer.',
      specialty: "Yucatecan trova serenades, Mérida's free cultural nights and jarana dance.",
      dateOfBirth: '1993-12-28',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['music', 'nightlife', 'art'],
      locationName: 'Mérida'
    }
  },
  {
    name: 'Lorena Dzul',
    email: 'guide-merida-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'dog',
      bio: 'Hammock maker.',
      specialty: 'Hammock weaving, guayabera shirts and Panama hats.',
      dateOfBirth: '1994-07-11',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['pt'],
      interestCodes: ['shopping', 'art', 'vintage'],
      locationName: 'Mérida'
    }
  },
  {
    name: 'Fernando Ortega',
    email: 'guide-puerto-vallarta-1@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'crocodile',
      bio: 'Boat captain.',
      specialty:
        'Whale watching from December to March, snorkeling at Los Arcos and boat trips to Yelapa.',
      dateOfBirth: '1995-02-22',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['en'],
      interestCodes: ['nature', 'sports', 'photography'],
      locationName: 'Puerto Vallarta'
    }
  },
  {
    name: 'Karla Delgado',
    email: 'guide-puerto-vallarta-2@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'cat',
      bio: 'Malecón regular.',
      specialty: 'Sunsets on the Malecón, beach bars and nightlife in the Zona Romántica.',
      dateOfBirth: '1996-09-05',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['fr'],
      interestCodes: ['nightlife', 'music', 'food'],
      locationName: 'Puerto Vallarta'
    }
  },
  {
    name: 'Raúl Moreno',
    email: 'guide-puerto-vallarta-3@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'fox',
      bio: 'Taco cart owner.',
      specialty: 'Fish tacos, raicilla, beach snacks and the best taco stands in town.',
      dateOfBirth: '1997-04-16',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['en'],
      interestCodes: ['food', 'street-food', 'cafes'],
      locationName: 'Puerto Vallarta'
    }
  },
  {
    name: 'Ana Sofía Campos',
    email: 'guide-puerto-vallarta-4@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'panda',
      bio: 'Gallery owner.',
      specialty: 'Art walks, Huichol bead art and the sculptures along the Malecón.',
      dateOfBirth: '1998-11-27',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['de'],
      interestCodes: ['art', 'shopping', 'history'],
      locationName: 'Puerto Vallarta'
    }
  },
  {
    name: 'Óscar Fuentes',
    email: 'guide-puerto-vallarta-5@example.com',
    localGuideStatus: 'APPROVED',
    profile: {
      nationalityCode: 'MX',
      avatarCode: 'rabbit',
      bio: 'Jungle guide.',
      specialty: 'Jungle hikes, zip lines and the Vallarta Botanical Garden.',
      dateOfBirth: '1999-06-10',
      nativeLanguageCodes: ['es'],
      learningLanguageCodes: ['ja'],
      interestCodes: ['hiking', 'nature', 'sports'],
      locationName: 'Puerto Vallarta'
    }
  }
]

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
