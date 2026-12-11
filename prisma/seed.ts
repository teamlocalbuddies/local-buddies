// Fills the locations table and creates the admin user. Countries and languages are not in the
// database: they are constants in src/lib/constants/.
// On a local database it also adds demo users and meetups (see prisma/seed-data/demo.ts).
// Run it with `npm run db:seed`. It's safe to run many times: rows are upserted, never duplicated.
//
// To seed production (Neon), run it with the direct Neon URL:
//   DATABASE_URL="<direct Neon URL>" npm run db:seed
import 'dotenv/config'
import { randomUUID } from 'node:crypto'
import { PrismaPg } from '@prisma/adapter-pg'
import { hashPassword } from 'better-auth/crypto'
import { PrismaClient, type LocalGuideStatus, type Role } from '../src/generated/prisma/client'
import { ADMIN_USER } from './seed-data/admin'
import {
  DEMO_GUIDES,
  DEMO_MEETUPS,
  DEMO_PASSWORD,
  DEMO_USERS,
  type DemoUser,
  type DemoUserKey
} from './seed-data/demo'
import { LOCATIONS } from './seed-data/locations'
import { fromDateString, todayIn, toDateString, zonedDateTimeToDate } from '../src/lib/time-zones'

// This script runs outside Next.js, so it creates its own client instead of importing
// '@/lib/prisma' (which is marked server-only).
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL })
})

const DAY = 24 * 60 * 60 * 1000
const HOUR = 60 * 60 * 1000

async function main() {
  for (const location of LOCATIONS) {
    await prisma.location.upsert({
      where: { countryCode_name: { countryCode: location.countryCode, name: location.name } },
      update: { timeZone: location.timeZone },
      create: location
    })
  }

  await upsertUserWithPassword({ ...ADMIN_USER, role: 'ADMIN' })
  console.log(`Seeded ${LOCATIONS.length} locations and the admin user (${ADMIN_USER.email}).`)

  // Fake users must never end up in production, so demo data only goes into a local database.
  if (isLocalDatabase()) {
    await seedDemoData()
    console.log(
      `Seeded ${Object.keys(DEMO_USERS).length} demo users and ${DEMO_GUIDES.length} demo guides (password: ${DEMO_PASSWORD}) and ${DEMO_MEETUPS.length} demo meetups.`
    )
  } else {
    console.log('Skipped demo data: DATABASE_URL is not a local database.')
  }
}

function isLocalDatabase() {
  const host = new URL(process.env.DATABASE_URL ?? '').hostname
  return host === 'localhost' || host === '127.0.0.1'
}

// Creates a user directly in the database (like Better Auth's sign up would), already verified.
// If the user exists, its role, statuses and verification are reset to the given values. The password
// is kept (it may have been changed via "Forgot password"), unless `resetPassword` is true —
// used for demo users, so they always log in with DEMO_PASSWORD.
async function upsertUserWithPassword(input: {
  name: string
  email: string
  password: string
  role?: Role
  localGuideStatus?: LocalGuideStatus
  localGuideRejectionReason?: string
  resetPassword?: boolean
}) {
  const localGuideStatus = input.localGuideStatus ?? 'NONE'
  const statuses = {
    role: input.role ?? 'USER',
    status: 'ACTIVE' as const,
    localGuideStatus,
    localGuideRejectionReason: input.localGuideRejectionReason ?? null,
    // Approved and rejected applications were "reviewed" now.
    localGuideReviewedAt:
      localGuideStatus === 'APPROVED' || localGuideStatus === 'REJECTED' ? new Date() : null
  }

  const user = await prisma.user.upsert({
    where: { email: input.email },
    update: { ...statuses, emailVerified: true },
    create: {
      id: randomUUID(),
      name: input.name,
      email: input.email,
      emailVerified: true,
      ...statuses
    }
  })

  // Better Auth keeps email/password logins in the `account` table (providerId "credential").
  const credentialAccount = await prisma.account.findFirst({
    where: { userId: user.id, providerId: 'credential' }
  })
  if (!credentialAccount) {
    await prisma.account.create({
      data: {
        id: randomUUID(),
        userId: user.id,
        accountId: user.id,
        providerId: 'credential',
        password: await hashPassword(input.password)
      }
    })
  } else if (input.resetPassword) {
    await prisma.account.update({
      where: { id: credentialAccount.id },
      data: { password: await hashPassword(input.password) }
    })
  }

  return user
}

async function findLocationId(name: string) {
  const location = await prisma.location.findFirstOrThrow({ where: { name } })
  return location.id
}

// Creates or resets a demo user with their profile, and their ID details if they applied to be a
// local guide.
async function upsertDemoUser(demoUser: DemoUser, idNumber: string) {
  const user = await upsertUserWithPassword({
    name: demoUser.name,
    email: demoUser.email,
    password: DEMO_PASSWORD,
    localGuideStatus: demoUser.localGuideStatus,
    localGuideRejectionReason: demoUser.localGuideRejectionReason,
    resetPassword: true
  })

  const { locationName, dateOfBirth, ...profile } = demoUser.profile
  const profileData = {
    ...profile,
    specialty: profile.specialty ?? null,
    dateOfBirth: new Date(dateOfBirth),
    locationId: locationName ? await findLocationId(locationName) : null,
    photoUrl: null
  }
  const existingProfile = await prisma.userProfile.findUnique({
    where: { userId: user.id },
    select: { id: true, specialty: true }
  })
  if (existingProfile && existingProfile.specialty !== profileData.specialty) {
    await prisma.specialtyEmbedding.deleteMany({ where: { profileId: existingProfile.id } })
  }
  await prisma.userProfile.upsert({
    where: { userId: user.id },
    update: profileData,
    create: { ...profileData, userId: user.id }
  })

  // Everyone who applied to be a local guide sent their ID on /onboarding/verify-id.
  if (demoUser.localGuideStatus === 'NONE') {
    await prisma.idVerification.deleteMany({ where: { userId: user.id } })
  } else {
    const idData = {
      legalName: demoUser.name,
      dateOfBirth: profileData.dateOfBirth,
      nationalityCode: profile.nationalityCode,
      idType: 'Passport',
      idNumber,
      submittedAt: new Date()
    }
    await prisma.idVerification.upsert({
      where: { userId: user.id },
      update: idData,
      create: { ...idData, userId: user.id }
    })
  }

  return user
}

async function seedDemoData() {
  // 1. Users + profiles
  const userIds = {} as Record<DemoUserKey, string>

  for (const [key, demoUser] of Object.entries(DEMO_USERS) as [DemoUserKey, DemoUser][]) {
    const user = await upsertDemoUser(demoUser, `DEMO-${key.toUpperCase()}`)
    userIds[key] = user.id
  }

  for (const [index, demoGuide] of DEMO_GUIDES.entries()) {
    await upsertDemoUser(demoGuide, `DEMO-GUIDE-${index + 1}`)
  }

  // 2. Meetups + messages. Re-running the seed resets each demo meetup to its starting state
  // (status, dates and chat), so you can test accepting, declining and "We met!" again.
  const now = Date.now()

  for (const demo of DEMO_MEETUPS) {
    const location = await prisma.location.findFirstOrThrow({ where: { name: demo.locationName } })
    // "Today" + n days in the meetup's city, as "YYYY-MM-DD".
    const today = todayIn(location.timeZone)
    const dayIn = (days: number) =>
      toDateString(new Date(fromDateString(today).getTime() + days * DAY))
    const atTime = (days: number, time: string) =>
      zonedDateTimeToDate(dayIn(days), time, location.timeZone)

    const invitedAt = new Date(now - demo.invitedDaysAgo * DAY)
    // The local guide answers one hour after the request, the time is agreed two hours later,
    // and "We met!" is pressed 3 hours after the meetup.
    const answeredAt = new Date(invitedAt.getTime() + HOUR)
    const scheduledFor = demo.scheduled ? atTime(demo.scheduled.inDays, demo.scheduled.time) : null
    const metAt = scheduledFor ? new Date(scheduledFor.getTime() + 3 * HOUR) : null
    const wasAccepted = ['IN_TALKS', 'SCHEDULED', 'COMPLETED'].includes(demo.status)

    const meetupData = {
      status: demo.status,
      travelerId: userIds[demo.traveler],
      localGuideId: userIds[demo.localGuide],
      locationId: location.id,
      // The language is agreed with the time: only scheduled meetups have one, and an open
      // proposal carries the one it suggests.
      practiceLanguageCode: demo.scheduled ? demo.practiceLanguageCode : null,
      proposedLanguageCode: demo.proposal ? demo.practiceLanguageCode : null,
      availableFrom: fromDateString(dayIn(demo.availableInDays[0])),
      availableUntil: fromDateString(dayIn(demo.availableInDays[1])),
      scheduledFor,
      meetingPoint: demo.scheduled?.meetingPoint ?? null,
      proposedFor: demo.proposal ? atTime(demo.proposal.inDays, demo.proposal.time) : null,
      proposedMeetingPoint: demo.proposal?.meetingPoint ?? null,
      proposedById: demo.proposal ? userIds[demo[demo.proposal.by]] : null,
      proposedAt: demo.proposal ? new Date(answeredAt.getTime() + HOUR) : null,
      invitedAt,
      acceptedAt: wasAccepted ? answeredAt : null,
      scheduledAt: scheduledFor ? new Date(answeredAt.getTime() + 2 * HOUR) : null,
      refusedAt: demo.status === 'REFUSED' ? answeredAt : null,
      canceledAt: null,
      canceledById: null,
      travelerCompletedAt: demo.travelerMet ? metAt : null,
      localGuideCompletedAt: demo.localGuideMet ? metAt : null
    }
    await prisma.meetup.upsert({
      where: { id: demo.id },
      update: meetupData,
      create: { ...meetupData, id: demo.id }
    })

    await prisma.meetupMessage.deleteMany({ where: { meetupId: demo.id } })
    await prisma.meetupMessage.createMany({
      data: demo.messages.map((message, index) => ({
        meetupId: demo.id,
        senderId: userIds[demo[message.from]],
        body: message.body,
        // One message every 10 minutes, starting with the invitation.
        createdAt: new Date(invitedAt.getTime() + index * 10 * 60 * 1000)
      }))
    })

    // Reviews: written the day after the meetup. The seed resets them, so you can test again.
    await prisma.review.deleteMany({ where: { meetupId: demo.id } })
    const reviewedAt = metAt ? new Date(metAt.getTime() + DAY) : invitedAt
    const reviews = [
      { review: demo.reviews?.byTraveler, author: 'traveler', recipient: 'localGuide' },
      { review: demo.reviews?.byLocalGuide, author: 'localGuide', recipient: 'traveler' }
    ] as const
    for (const { review, author, recipient } of reviews) {
      if (!review) continue
      await prisma.review.create({
        data: {
          meetupId: demo.id,
          authorId: userIds[demo[author]],
          recipientId: userIds[demo[recipient]],
          recipientRole: recipient === 'traveler' ? 'TRAVELER' : 'LOCAL_GUIDE',
          rating: review.rating,
          comment: review.comment ?? null,
          createdAt: reviewedAt
        }
      })
    }
  }
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
