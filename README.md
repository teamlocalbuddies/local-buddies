# Local Buddies

Term project (WD301/WD401, group 2).

Local Buddies is a mobile-first web app that connects **travelers** with **local residents** for
cultural experiences and language exchange. Travelers find locals by destination, languages and
interests, chat with them and arrange in-person meetups. It's about meeting in real life, not
another social network. Read the full description on the [About page](<src/app/(public)/about/page.tsx>).

## Stack

| Area       | Tool                                                                                                                         | Version |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------- | ------- |
| Framework  | [Next.js](https://nextjs.org/docs) (App Router)                                                                              | 16      |
| UI library | [React](https://react.dev)                                                                                                   | 19      |
| Language   | [TypeScript](https://www.typescriptlang.org/docs/) (strict)                                                                  | 5       |
| Styling    | [Tailwind CSS](https://tailwindcss.com/docs)                                                                                 | 4       |
| Components | [shadcn/ui](https://ui.shadcn.com) (Radix base) + [Lucide](https://lucide.dev) icons                                         | —       |
| Validation | [Zod](https://zod.dev)                                                                                                       | 4       |
| ORM        | [Prisma](https://www.prisma.io/docs)                                                                                         | 7       |
| Database   | [PostgreSQL](https://www.postgresql.org/docs/) (Docker locally, [Neon](https://neon.com) in production)                      | 17      |
| Auth       | [Better Auth](https://www.better-auth.com/docs) (email + password)                                                           | 1       |
| Email      | [React Email](https://react.email) + [Nodemailer](https://nodemailer.com) (SMTP), [Resend](https://resend.com) in production | —       |
| Local mail | [Mailpit](https://mailpit.axllent.org) (fake inbox, Docker)                                                                  | 1       |
| Formatting | [Prettier](https://prettier.io/docs/) + Tailwind class sorting                                                               | 3       |
| Linting    | [ESLint](https://eslint.org/docs/latest/) (Next.js config)                                                                   | 9       |
| Runtime    | [Node.js](https://nodejs.org)                                                                                                | 22+     |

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

Start the database and the local email inbox (Mailpit):

```bash
npm run db:up
```

> **No Docker?** Use your own Postgres (see [Database](#database)) and set `SMTP_HOST=""` in
> `.env`. Emails are then printed in the terminal running `npm run dev` instead of Mailpit, so
> you can still copy the verification and password reset links from there.

Create the tables:

```bash
npx prisma migrate dev
```

Fill in the locations the app needs and create the admin user
(**admin@localbuddies.online** / **admin**). On your local database it also adds demo users and
meetups, all with the password **123** (the login page lists them on localhost) — log in as **emma@example.com** (local guide) or
**yuki@example.com** (traveler) to click around:

```bash
npm run db:seed
```

```bash
npm run dev
```

Open http://localhost:3000, click **Sign up** and create an account. Then open the local inbox at
http://localhost:8025 (or check your terminal if you have no Docker), click **Verify my email**,
and you'll land logged in on the protected **Users** page.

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

With either option, run `npx prisma migrate dev` to create the tables and `npm run db:seed` to
fill the locations and create the admin user. Run them again whenever you pull a
change that adds a migration or new seed data. The seed is safe to run many times.

## Emails

The app sends two emails: the **verification link** after sign up and the **password reset link**
from `/forgot-password`. Both go through `sendEmail()` in `src/lib/email.ts`, and their
templates are React components in `src/emails/`.

- **See the emails you send locally:** open **Mailpit** at http://localhost:8025. It starts with
  `npm run db:up` and catches every email, so nothing reaches a real inbox and any fake address
  works (e.g. `alex@example.test`).
- **No Docker?** Set `SMTP_HOST=""` in `.env`. Every email, including its link, is then printed
  in the terminal running `npm run dev`. Copy the link from there into your browser.
- **Designing a template:** run `npm run email:dev` and open http://localhost:3001 for a live
  preview with sample data.
- **Production (Resend):** emails are sent from our verified domain **localbuddies.online**.
  Only the `SMTP_*` and `EMAIL_FROM` values change (see the comment in `.env.example`); ask the
  project owner for the Resend API key and never commit it. Want to test real delivery from your
  machine? Put the Resend values in your own `.env` and use your real email address.

## AI guide search

**Ask Local Buddy** (`/traveler/discover/ask`, the button on Discover) is a chat that finds local
guides by what the traveler wants to do. It uses our **LLM gateway** for two things:

- **Embeddings**: each guide's specialty is turned into a vector (a list of numbers) once, and the
  traveler's request is compared with it to find similar guides.
- **Chat**: reads the search conditions out of the messages and picks the guides that really match.

The rest of the app works without the gateway. Only the chat shows "Sorry, Local Buddy isn't
available right now".

> [!NOTE]
> The gateway needs an API key. **Ask Tatsuya to share `LLM_GATEWAY_API_KEY` with you.** Never
> commit it.

**Setup**

1. Add the gateway settings to `.env` (the URL is already in `.env.example`):
   ```bash
   LLM_GATEWAY_URL="https://api-llm-gateway-stg.yk-graph.com/v1"
   LLM_GATEWAY_API_KEY="<the key from Tatsuya>"
   ```
2. Check the connection. It should print an embedding and a chat answer:
   ```bash
   npm run llm:check
   ```
3. Make sure your database has the latest tables and the demo guides (5 in every location,
   `guide-<location>-<1-5>@example.com`, password **123**):
   ```bash
   npx prisma migrate dev
   npm run db:seed
   ```
   To start from an empty **local** database instead (this deletes everything in `DATABASE_URL`,
   so check that it points to `localhost`, not Neon):
   ```bash
   npm run db:reset   # drop everything and apply every migration again
   npm run db:seed    # Prisma 7 doesn't run the seed after a reset
   ```
4. Embed every specialty that has no embedding yet (takes a few minutes, safe to re-run). The seed
   doesn't call the gateway, so run this after every seed:
   ```bash
   npm run embeddings:sync
   ```
5. Start the app with `npm run dev`.

**Try it**

1. Log in as `yuki@example.com` (password **123**).
2. On **Discover**, pick a country (e.g. **South Korea**) and tap **Ask Local Buddy**.
3. Write what you want, e.g. "I want to visit Seoul, I love skincare and K-beauty". An answer takes
   about 7–12 s; the first one after a while can be slower (the model is loading).

You can also try it in the terminal, without the UI:

```bash
npm run search:try -- "ramen" --city Tokyo                            # the search
npm run slots:try -- --country KR "Seoul, K-beauty" "20s please"      # reading conditions from messages
```

**Good to know**

- When a guide saves a new specialty, it's embedded automatically after the save. If the gateway
  was down, run `npm run embeddings:sync` again later.
- Tuning values and prompts are in `src/lib/constants/guide-search.ts`.

## Scripts

| Command                                              | What it does                                                            |
| ---------------------------------------------------- | ----------------------------------------------------------------------- |
| `npm run dev`                                        | Start the dev server                                                    |
| `npm run build` / `npm start`                        | Production build / run it                                               |
| `npm run format`                                     | Format all files with Prettier                                          |
| `npm run check`                                      | Prettier check + ESLint + TypeScript (run before a PR!)                 |
| `npm run db:up` / `npm run db:down`                  | Start / stop Docker Postgres + Mailpit (optional)                       |
| `npm run email:dev`                                  | Preview email templates at http://localhost:3001                        |
| `npm run db:migrate -- --name <change>`              | Create and apply a migration after editing the schema                   |
| `npm run db:studio`                                  | Open Prisma Studio to browse the data                                   |
| `npm run db:seed`                                    | Fill locations, admin user and local demo data (safe to re-run)         |
| `npm run db:reset`                                   | Wipe the local database and re-run all migrations                       |
| `npm run llm:check`                                  | Call the LLM gateway once to check the connection                       |
| `npm run embeddings:sync`                            | Embed every guide specialty that has no embedding yet (after `db:seed`) |
| `npm run search:try -- "ramen" --city Tokyo`         | Try the AI guide search in the terminal                                 |
| `npm run slots:try -- --country JP "Tokyo, temples"` | Try reading search conditions from chat messages                        |

## Formatting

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
  (public)/             pages anyone can see: /, /about, /terms, /privacy
  (auth)/               /login, /signup, /verify-email, /forgot-password, /reset-password
  (protected)/          pages that need a logged-in user:
                        /onboarding, /traveler, /local, /profile, /badges, /avatar
  admin/                admin/(dashboard)/: sidebar screens, admins only (home: /admin/users)
  api/auth/[...all]/    Better Auth endpoints
  api/me/               example of a protected API route
src/components/ui/      shadcn components (add more: npx shadcn@latest add <name>)
src/components/         our components, grouped by feature
src/emails/             React Email templates
src/lib/                auth, prisma client, email sender, session helpers, zod schemas
src/server/actions/     Server Actions (form submissions)
src/proxy.ts            redirects logged-out users away from protected pages
```

## Git workflow

Nobody pushes to `main` directly. Every change goes through its own branch and a Pull Request (PR).

**1. Start from the latest `main` and create a branch**

```bash
git switch main
git pull
git switch -c feat/event-list
```

Branch names: `feat/<thing>` for new features, `fix/<thing>` for bug fixes, `chore/<thing>` for
setup, config or dependency changes. Keep the name short and in kebab-case.

**2. Work and commit in small steps**

```bash
git add .
git commit -m "feat: add event list page"
```

Start the commit message with the same prefix as the branch (`feat:`, `fix:`, `chore:`), then say
what changed. If you changed `prisma/schema.prisma`, commit the new migration folder too.

**3. Check everything before pushing**

```bash
npm run check
```

It must pass (Prettier + ESLint + TypeScript). Run `npm run format` to fix formatting.

**4. Push the branch and open a PR**

```bash
git push -u origin feat/event-list
```

Then open the PR on GitHub (the link appears after the push), or with the GitHub CLI:

```bash
gh pr create --base main
```

The PR description template (`.github/pull_request_template.md`) loads automatically: fill in
every section. A good description says **what** changed, **why**, **how to test it**, and
anything the reviewer should look at carefully (new env variables, migrations, screenshots of UI
changes).

**5. Review and merge**

- At least one teammate reviews and approves the PR before it's merged.
- To update a PR, push more commits to the same branch. Don't open a new PR.
- If `main` moved on, update your branch with `git pull origin main`, fix any conflicts, run
  `npm run check`, and push again.
- After merging, delete the branch and switch back to `main` (`git switch main && git pull`).
  If the PR added a migration, everyone runs `npx prisma migrate dev` after pulling (and
  `npm run db:seed` if it changed the seed data).

## Deploy (CI/CD)

We can't connect this school repo to Vercel, so GitHub Actions copies `main` to our own repo
([teamlocalbuddies/local-buddies](https://github.com/teamlocalbuddies/local-buddies)), and Vercel
deploys from there.

```
Merge a PR into main
  → CI (.github/workflows/ci.yml): npm run check
  → CD (.github/workflows/cd.yml): copies the files to teamlocalbuddies/local-buddies main
  → Vercel deploys
```

- CI only runs after a merge into `main` (not on PRs, to save Actions minutes), so run
  `npm run check` yourself before pushing.
- If CI fails, the code stays on `main` but nothing is deployed. Fix it with a normal `fix/...` PR.
- Never push to `teamlocalbuddies/local-buddies` by hand: the next sync overwrites it.
- To deploy again without a new merge: Actions → CD → **Run workflow**.
- CD uses the `DEPLOY_REPO_TOKEN` secret (a fine-grained token from the `teamlocalbuddies`
  account with **Contents: Read and write** on that repo only). When it expires, create a new
  one and update the secret.
