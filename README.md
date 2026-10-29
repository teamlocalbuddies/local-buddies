# Local Buddies

Term project (WD301/WD401, group 2). Built with Next.js, React, TypeScript, Tailwind CSS,
shadcn/ui, Zod, Prisma + PostgreSQL and Better Auth.

## Getting started

You need **Node.js 22+** (see `.nvmrc`) and a **PostgreSQL** database. Docker is the easiest
way to get one, but it's not required (see [Database](#database) below).

```bash
npm install
```

```bash
cp .env.example .env
```

Open `.env` and replace `BETTER_AUTH_SECRET` with your own random value (`openssl rand -base64 32`).

Start the database (skip this if you use your own Postgres):

```bash
npm run db:up
```

Create the tables:

```bash
npx prisma migrate dev
```

```bash
npm run dev
```

Open http://localhost:3000, click **Sign up**, create an account, and you'll land on the
protected **Users** page.

## Database

The app only needs a Postgres connection string in `DATABASE_URL` (in `.env`). Pick one option:

**Option A: Docker (recommended).** `npm run db:up` starts Postgres 17 from `docker-compose.yml`
on port **5439**, which already matches the default `DATABASE_URL` in `.env.example`.
If port 5439 is taken on your machine, set `DB_PORT` in `.env` to a free port and change the
port in `DATABASE_URL` to match. Stop it with `npm run db:down` (your data is kept).

**Option B: Your own Postgres** (Postgres.app, Homebrew, the Windows installer…). Create an
empty database and point `DATABASE_URL` at it, for example:

```bash
createdb local_buddies
```

```
DATABASE_URL="postgresql://<your-user>:<your-password>@localhost:5432/local_buddies"
```

With either option, run `npx prisma migrate dev` to create the tables, and run it again
whenever you pull a change that adds a migration.

## Scripts

| Command                                 | What it does                                            |
| --------------------------------------- | ------------------------------------------------------- |
| `npm run dev`                           | Start the dev server                                    |
| `npm run build` / `npm start`           | Production build / run it                               |
| `npm run format`                        | Format all files with Prettier                          |
| `npm run check`                         | Prettier check + ESLint + TypeScript (run before a PR!) |
| `npm run db:up` / `npm run db:down`     | Start / stop the Docker Postgres (optional)             |
| `npm run db:migrate -- --name <change>` | Create and apply a migration after editing the schema   |
| `npm run db:studio`                     | Open Prisma Studio to browse the data                   |
| `npm run db:reset`                      | Wipe the local database and re-run all migrations       |

## Formatting (please read)

We use Prettier so everyone's code looks the same: **no semicolons, single quotes, no trailing
commas**. The config is in `.prettierrc.json`.

- **VS Code / Cursor:** install the recommended extensions when prompted (`.vscode/extensions.json`).
  Format-on-save is already configured in `.vscode/settings.json`.
- **Other editors:** enable "format on save" with Prettier, or run `npm run format` before committing.
- If your editor keeps adding semicolons, it's using its own formatter: make sure Prettier is
  the default formatter and that it picks up the project's `.prettierrc.json`.

## Using AI tools

All AI rules live in **[`AGENTS.md`](AGENTS.md)**: stack, folder structure, conventions and
"definition of done". Every tool reads it:

| Tool                                            | How it gets the rules                                     |
| ----------------------------------------------- | --------------------------------------------------------- |
| OpenAI Codex, Cursor, GitHub Copilot, Windsurf… | Read `AGENTS.md` automatically                            |
| Claude Code                                     | Reads `CLAUDE.md`, which imports `AGENTS.md`              |
| Gemini CLI / Gemini Code Assist                 | Reads `GEMINI.md`, which imports `AGENTS.md`              |
| ChatGPT / Gemini / Claude **web chat**          | Paste `AGENTS.md` at the start of the chat (or upload it) |

**Only edit `AGENTS.md`.** Don't put rules in `CLAUDE.md` / `GEMINI.md`, or the tools will drift
apart. If you notice your AI repeating a mistake, add a rule to `AGENTS.md` in a PR.

## Project structure

```
prisma/                 schema + migrations
src/app/                pages (App Router); (folders) in parentheses don't appear in the URL
  (public)/             pages anyone can see: / and /about
  (auth)/               /login, /signup (logged-in users are sent to /users)
  (protected)/          pages that need a logged-in user: /users
  api/auth/[...all]/    Better Auth endpoints
  api/me/               example of a protected API route
src/components/ui/      shadcn components (add more: npx shadcn@latest add <name>)
src/components/         our components, grouped by feature
src/lib/                auth, prisma client, session helpers, zod schemas
src/server/actions/     Server Actions (form submissions)
src/proxy.ts            redirects logged-out users away from protected pages
```
