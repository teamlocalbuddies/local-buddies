import { headers } from 'next/headers'

// The seed data lives outside src/, so it can't use the @/ alias.
import { ADMIN_USER } from '../../../prisma/seed-data/admin'
import { DEMO_PASSWORD, DEMO_USERS } from '../../../prisma/seed-data/demo'

// Hostname of the current request, without the port.
async function isLocalhost() {
  const host = (await headers()).get('host') ?? ''
  const hostname = host.split(':')[0]
  return hostname === 'localhost' || hostname === '127.0.0.1'
}

// Helper box on /login listing the seeded accounts, so the team can log in quickly while
// developing. Only rendered on localhost: these accounts are never seeded in production.
export async function DemoAccounts() {
  if (!(await isLocalhost())) return null

  const demoUsers = Object.values(DEMO_USERS)
  const groups = [
    {
      title: 'Local guides',
      users: demoUsers.filter((user) => user.localGuideStatus === 'APPROVED')
    },
    {
      title: 'Locals waiting or rejected (see /admin/id-reviews)',
      users: demoUsers.filter(
        (user) => user.localGuideStatus === 'PENDING' || user.localGuideStatus === 'REJECTED'
      )
    },
    { title: 'Travelers', users: demoUsers.filter((user) => user.localGuideStatus === 'NONE') }
  ]

  return (
    <section className="mx-4 mb-6 grid gap-3 rounded-xl border border-dashed p-4 text-sm">
      <p className="font-semibold">Demo accounts (only shown on localhost)</p>
      <p>
        Password for every demo user: <code className="font-semibold">{DEMO_PASSWORD}</code>
      </p>
      {groups.map((group) => (
        <div key={group.title} className="grid gap-1">
          <p className="text-xs font-medium text-muted-foreground">{group.title}</p>
          <ul className="grid gap-0.5">
            {group.users.map((user) => (
              <li key={user.email}>
                <code className="select-all">{user.email}</code>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="grid gap-1">
        <p className="text-xs font-medium text-muted-foreground">Admin</p>
        <p>
          <code className="select-all">{ADMIN_USER.email}</code> /{' '}
          <code className="select-all">{ADMIN_USER.password}</code>
        </p>
      </div>
      <div className="grid gap-1 border-t pt-3">
        <p className="text-xs font-medium text-muted-foreground">
          No demo data yet? With the database running, run:
        </p>
        <pre className="overflow-x-auto rounded-md bg-muted p-2 text-xs">
          {'npm run db:up   # Docker only\nnpx prisma migrate dev\nnpm run db:seed'}
        </pre>
        <p className="text-xs font-medium text-muted-foreground">
          Run the seed again anytime to reset the demo meetups.
        </p>
      </div>
    </section>
  )
}
