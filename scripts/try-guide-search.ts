import 'dotenv/config'
import { MAX_CANDIDATES, MIN_SIMILARITY } from '../src/lib/constants/guide-search'
import {
  chooseGuides,
  embedGuideSearchQuery,
  NO_GUIDE_SEARCH_FILTERS,
  pickCandidates,
  rankGuides,
  widenToCountry,
  type GuideSearchFilters,
  type RankedGuide
} from '../src/lib/guide-search'
import { prisma } from '../src/lib/prisma'

const BELOW_THRESHOLD_SHOWN = 3
const USAGE = `Usage: npm run search:try -- "<what the traveler wants>" [options]
  --city Tokyo,Yokohama   --country JP   --age 20-29
  --interests anime,temples   --learning es   --rating 4`

function secondsSince(start: number) {
  return `${((performance.now() - start) / 1000).toFixed(2)} s`
}

function list(value: string | undefined) {
  return value ? value.split(',').map((item) => item.trim()) : []
}

function parseArgs() {
  const args = process.argv.slice(2)
  const options: Record<string, string> = {}
  const words: string[] = []
  for (let i = 0; i < args.length; i++) {
    if (args[i].startsWith('--')) {
      options[args[i].slice(2)] = args[i + 1] ?? ''
      i++
    } else {
      words.push(args[i])
    }
  }
  return { topic: words.join(' '), options }
}

async function buildFilters(options: Record<string, string>): Promise<GuideSearchFilters | null> {
  const cityNames = list(options.city)
  const cities = await prisma.location.findMany({
    where: { name: { in: cityNames } },
    select: { id: true, countryCode: true }
  })
  if (cities.length !== cityNames.length) return null

  const [ageMin, ageMax] = options.age ? options.age.split('-').map(Number) : [null, null]
  return {
    ...NO_GUIDE_SEARCH_FILTERS,
    countryCode: options.country?.toUpperCase() ?? cities[0]?.countryCode ?? null,
    cityIds: cities.map((city) => city.id),
    ageMin: ageMin ?? null,
    ageMax: ageMax ?? ageMin ?? null,
    interestCodes: list(options.interests),
    learningLanguageCodes: list(options.learning),
    minRating: options.rating ? Number(options.rating) : null
  }
}

function printGuide(guide: RankedGuide, prefix: string, note = '') {
  const score = guide.score === null ? '  -  ' : guide.score.toFixed(3)
  console.log(`${prefix} ${score}  ${guide.name} (${guide.locationName})${note}`)
  console.log(`   ${guide.specialty ?? '(no specialty)'}`)
  console.log(`   Interests: ${guide.interestCodes.join(', ')}\n`)
}

function printRanking(
  label: string,
  ranked: RankedGuide[],
  interestCodes: string[],
  seconds: string
) {
  const candidates = pickCandidates(ranked, interestCodes)
  const candidateIds = new Set(candidates.map((guide) => guide.userId))
  const below = ranked
    .filter((guide) => !candidateIds.has(guide.userId))
    .slice(0, BELOW_THRESHOLD_SHOWN)

  console.log(`Area:  ${label} (${ranked.length} guides match the filters, ${seconds})`)
  console.log(`Candidates: ${candidates.length} (max ${MAX_CANDIDATES})\n`)
  candidates.forEach((guide, index) =>
    printGuide(guide, `${index + 1}.`, guide.matchedBy === 'interest' ? '  [interest]' : '')
  )

  if (below.length > 0) {
    console.log('Best of the rest:\n')
    below.forEach((guide) => printGuide(guide, '-'))
  }
  return candidates
}

async function main() {
  const { topic, options } = parseArgs()
  if (!topic) {
    console.error(USAGE)
    process.exitCode = 1
    return
  }

  const filters = await buildFilters(options)
  if (!filters) {
    console.error(`Unknown city in: ${options.city}`)
    process.exitCode = 1
    return
  }
  const label = options.city ?? filters.countryCode ?? 'all'

  console.log(`Topic: ${topic}`)
  console.log(`MIN_SIMILARITY ${MIN_SIMILARITY}, MAX_CANDIDATES ${MAX_CANDIDATES}`)
  console.log('Filters:', { ...filters, cityIds: list(options.city) }, '\n')

  const start = performance.now()
  const queryEmbedding = await embedGuideSearchQuery(topic)
  const ranked = await rankGuides({ queryEmbedding, filters })
  let candidates = printRanking(label, ranked, filters.interestCodes, secondsSince(start))

  const countryFilters = widenToCountry(filters)
  if (candidates.length === 0 && countryFilters) {
    console.log(`No candidates in ${label}: the app searches the whole country.\n`)
    const countryStart = performance.now()
    const countryRanked = await rankGuides({ queryEmbedding, filters: countryFilters })
    candidates = printRanking(
      countryFilters.countryCode ?? 'all',
      countryRanked,
      filters.interestCodes,
      secondsSince(countryStart)
    )
  }

  if (candidates.length === 0) {
    console.log('No candidates: the app answers without calling the chat model.')
    return
  }

  const chatStart = performance.now()
  const choice = await chooseGuides(topic, candidates)
  console.log(`Answer (${secondsSince(chatStart)}):\n`)
  console.log(`  ${choice.message}\n`)
  choice.guides.forEach((guide) => {
    console.log(`  - ${guide.name} (${guide.locationName}): ${guide.reason ?? '(no reason)'}`)
  })
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
