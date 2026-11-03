// Fills the locations table and creates the admin user. Countries and languages are not in the
// database: they are constants in src/lib/constants/.
// Run it with `npm run db:seed`. It's safe to run many times: rows are upserted, never duplicated.
//
// To seed production (Neon), run it with the direct Neon URL:
//   DATABASE_URL="<direct Neon URL>" npm run db:seed
import 'dotenv/config'
import { randomUUID } from 'node:crypto'
import { PrismaPg } from '@prisma/adapter-pg'
import { hashPassword } from 'better-auth/crypto'
import { PrismaClient } from '../src/generated/prisma/client'
import { ADMIN_USER } from './seed-data/admin'
import { LOCATIONS } from './seed-data/locations'

// This script runs outside Next.js, so it creates its own client instead of importing
// '@/lib/prisma' (which is marked server-only).
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL })
})

async function main() {
  for (const location of LOCATIONS) {
    await prisma.location.upsert({
      where: { countryCode_name: location },
      update: {},
      create: location
    })
  }

  await seedAdmin()

  console.log(`Seeded ${LOCATIONS.length} locations and the admin user (${ADMIN_USER.email}).`)
}

// Creates the admin directly in the database (like Better Auth's sign up would), already
// verified and with role ADMIN. If the admin exists, only the role and verification are
// refreshed, so a password changed later (e.g. via "Forgot password") is never overwritten.
async function seedAdmin() {
  const admin = await prisma.user.upsert({
    where: { email: ADMIN_USER.email },
    update: { role: 'ADMIN', emailVerified: true },
    create: {
      id: randomUUID(),
      name: ADMIN_USER.name,
      email: ADMIN_USER.email,
      emailVerified: true,
      role: 'ADMIN'
    }
  })

  // Better Auth keeps email/password logins in the `account` table (providerId "credential").
  const credentialAccount = await prisma.account.findFirst({
    where: { userId: admin.id, providerId: 'credential' }
  })
  if (!credentialAccount) {
    await prisma.account.create({
      data: {
        id: randomUUID(),
        userId: admin.id,
        accountId: admin.id,
        providerId: 'credential',
        password: await hashPassword(ADMIN_USER.password)
      }
    })
  }
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
