import 'dotenv/config'
import {
  extractSlotChanges,
  hasSlotChanges,
  mergeSlots,
  type SearchCity,
  type SlotChanges
} from '../src/lib/guide-search-slots'
import { prisma } from '../src/lib/prisma'
import {
  EMPTY_GUIDE_SEARCH_SLOTS,
  type GuideSearchSlots
} from '../src/lib/validations/guide-search'

function parseArgs() {
  const args = process.argv.slice(2)
  const messages: string[] = []
  let country: string | null = null
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--country') {
      country = args[i + 1]?.toUpperCase() ?? null
      i++
    } else {
      messages.push(args[i])
    }
  }
  return { country, messages }
}

function cityNames(ids: string[], cities: SearchCity[]) {
  return cities.filter((city) => ids.includes(city.id)).map((city) => city.name)
}

function printChanges(changes: SlotChanges, cities: SearchCity[]) {
  const shown = {
    ...changes,
    cityIds: cityNames(changes.cityIds, cities),
    unknownPlace: changes.unknownPlace && {
      name: changes.unknownPlace.name,
      nearbyCities: cityNames(changes.unknownPlace.nearbyCityIds, cities)
    }
  }
  const filled = Object.entries(shown).filter(
    ([, value]) => value !== null && value !== false && !(Array.isArray(value) && !value.length)
  )
  console.log('  Changes:', filled.length ? Object.fromEntries(filled) : '(none: ask again)')
}

function printSlots(slots: GuideSearchSlots, cities: SearchCity[]) {
  console.log('  Slots:  ', {
    ...slots,
    cityIds: slots.anywhere ? 'anywhere' : cityNames(slots.cityIds, cities)
  })
}

async function main() {
  const { country, messages } = parseArgs()
  if (messages.length === 0) {
    console.error(
      'Usage: npm run slots:try -- --country JP "<first message>" ["<next message>" ...]'
    )
    process.exitCode = 1
    return
  }

  const cities = await prisma.location.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true, countryCode: true }
  })
  let slots: GuideSearchSlots = { ...EMPTY_GUIDE_SEARCH_SLOTS, countryCode: country }
  console.log(`Country from the cookie: ${country ?? '(none)'}\n`)

  for (const message of messages) {
    const start = performance.now()
    const changes = await extractSlotChanges({ message, slots, cities })
    console.log(`> ${message}  (${((performance.now() - start) / 1000).toFixed(2)} s)`)
    printChanges(changes, cities)
    if (hasSlotChanges(changes)) slots = mergeSlots(slots, changes, cities)
    printSlots(slots, cities)
    console.log()
  }
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
