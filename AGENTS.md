# Local Buddies — AI agent instructions

This file is the **single source of truth** for every AI coding tool used on this project
(Claude Code, OpenAI Codex, Gemini CLI, Cursor, GitHub Copilot, etc.).
`CLAUDE.md` and `GEMINI.md` only import this file. **Edit rules here, nowhere else.**

We are a team of 6 students with different experience levels. Prefer simple, readable
code over clever code, and explain non-obvious decisions in short comments or in your reply.

## What we're building

**Local Buddies** connects **travelers** with **local residents** for cultural experiences and
language exchange. Travelers discover locals by destination (country and city), see their
languages and interests, start a conversation, and arrange an **in-person meetup**. Locals get to
practice a second language and meet people from other cultures.

- It is **not a social network**: no content feeds, posts, followers or likes. Every feature
  should help two compatible people meet in real life.
- **Mobile-first.** Design and build for phone screens first.
- Users act as a **traveler** or a **local** (see `src/app/(protected)/traveler` and `local`).
- The full description is on the About page: `src/app/(public)/about/page.tsx`.

## Stack

- **Next.js 16** (App Router, `src/` dir) + **React 19** + **TypeScript** (strict)
- **Tailwind CSS v4** + **shadcn/ui** (Radix base, "nova" style, `lucide-react` icons)
- **Zod v4** for all validation
- **Prisma 7** ORM + **PostgreSQL** (Docker or own Postgres locally, **Neon** in production)
- **Better Auth** for authentication (email + password, email verification, password reset)
- **React Email** templates sent over **SMTP** with Nodemailer (**Mailpit** locally, **Resend** in production)
- **Prettier** for formatting, **ESLint** for linting
- **No unit tests.** Do not add test frameworks or test files.

## Production

- Domain: **localbuddies.online**. Emails are sent from it through Resend (`EMAIL_FROM`).
- Database: **Neon**. The app uses the pooled URL (host contains `-pooler`). Migrations use the
  direct URL (same URL without `-pooler`) with `npx prisma migrate deploy` — **never run
  `migrate dev`, `migrate reset` or `db push` against Neon.**
- Hosting: **Vercel**, connected to `teamlocalbuddies/local-buddies` (not this school repo). Set
  `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL="https://localbuddies.online"` and the
  `SMTP_*`/`EMAIL_FROM` values there.
- Deploys are automatic: a push to `main` runs CI (`.github/workflows/ci.yml`, `npm run check`),
  and when it passes, CD (`cd.yml`) copies the files to `teamlocalbuddies/local-buddies` `main`.
  CI doesn't run on PRs, so `npm run check` before pushing is the only check before merge. Never
  push to the deploy repo directly. Details: "Deploy (CI/CD)" in `README.md`.
- Never put production secrets (Neon URL, Resend API key) in code, commits or `.env.example`.

## Commands

```bash
npm run dev           # start the app on http://localhost:3000
npm run db:up         # start Postgres (port 5439) + Mailpit (inbox at http://localhost:8025) in Docker
npm run email:dev     # preview email templates at http://localhost:3001
npm run db:migrate -- --name <change>  # create + apply a migration, then regenerate client
npm run db:seed       # locations + admin user (+ demo users/meetups on a local DB; safe to re-run)
npm run llm:check     # call the LLM gateway once (embedding + chat) to check the connection
npm run embeddings:sync  # embed every specialty that has no embedding yet (run after db:seed)
npm run search:try -- "ramen" --city Tokyo  # try the AI guide search in the terminal (or --country JP;
                      # filters: --age 20-29 --interests food --learning es --rating 4)
npm run slots:try -- --country JP "Tokyo, temples" "20s please"  # try reading search conditions from chat messages
npm run db:studio     # browse the database
npm run format        # format everything with Prettier
npm run check         # format check + lint + typecheck — run before finishing any task
npm run build         # production build
```

## Project structure

```
prisma/schema.prisma        # database models (auth models + app models)
prisma/migrations/          # generated SQL migrations — commit them, never edit applied ones
prisma/seed.ts              # fills locations + creates the admin user
prisma/seed-data/           # the lists the seed uses: locations, admin, demo users + meetups
scripts/                    # scripts run with tsx: check-llm-gateway.ts, sync-specialty-embeddings.ts,
                            # try-guide-search.ts, try-guide-search-slots.ts
src/app/                    # routes (App Router). (folders) in parentheses are route groups:
                            # they organize files and share a layout but are NOT part of the URL
  (public)/                     # pages anyone can see, no header: / (landing), /about, /terms, /privacy
  (auth)/login, (auth)/signup   # login/signup; logged-in users are sent to getHomePath() (see Modes)
  (auth)/verify-email           # "check your inbox" + resend link; verification link lands here
  (auth)/forgot-password        # request a password reset email
  (auth)/reset-password         # reset link lands here (?token=...) to choose a new password
  (protected)/                  # pages that require login (layout calls requireSession())
    onboarding/                   # first-time setup: mode, profile (+ avatar, preview) (no tab bar)
    traveler/  local/             # the two modes, each with its own layout (bottom tab bar)
    profile/edit, profile/area    # screens shared by both modes (area = the user's city; open
                                  # to anyone, so travelers can add a city before applying)
    profile/specialty             # what a local guide can show travelers (asked before applying)
    profile/edit-avatar           # upload a photo or pick a character (linked from Edit profile)
    verify-id                     # local guide application: send ID, review status (no tab bar)
    badges                       # the user's badge tiers and progress, in both modes
  admin/(dashboard)/            # admin screens, admins only (requireAdmin()): users(/[id])
                                # (the admin home, with summary cards), id-reviews(/[id]),
                                # admins. /admin redirects to /admin/users.
  not-found.tsx                 # our 404 page (unknown URLs and notFound())
  (public)/not-authorized       # where requireAdmin() sends non-admins
  (public)/account-suspended    # where requireSession() sends SUSPENDED users
  api/auth/[...all]/route.ts    # Better Auth HTTP handler — do not touch
  api/me/route.ts               # example of a protected API route (returns 401 JSON)
src/components/ui/          # shadcn components (generated — add with `npx shadcn@latest add <name>`)
src/components/             # our own components, grouped by feature (e.g. components/auth/)
src/components/layout/      # site-header, tab bars, admin sidebar
src/hooks/                  # our own React hooks (use-*.ts), e.g. useShowOnce()
src/lib/auth.ts             # Better Auth server config
src/lib/auth-client.ts      # Better Auth browser client
src/lib/session.ts          # getSession() / requireSession() / requireLocalGuide() / requireAdmin()
src/lib/meetups.ts          # meetup queries shared by the traveler and local screens
src/lib/format.ts           # formatDateTime(), formatMeetupTime()… for every date shown on screen
src/lib/time-zones.ts       # meetup times in the city's time zone (see Meetup lifecycle)
src/lib/meetup-emails.ts    # the emails of the meetup process
src/lib/reviews.ts          # review rules (canWriteReview) and queries (ratings, reviews received)
src/lib/badges.ts           # badge progress, calculated in one query for one user or a list
src/lib/mode.ts             # traveler/local mode cookie + getHomePath() (where to send a user)
src/lib/constants/cookies.ts # every cookie name + shared options (logout deletes them all)
src/lib/prisma.ts           # the shared Prisma client
src/lib/email.ts            # sendEmail() — the only way the app sends emails
src/lib/llm-gateway.ts      # the only way the app calls the LLM gateway (embeddings + chat)
src/lib/guide-search.ts     # AI guide search: filters and ranks local guides by specialty (tuning
                            # values like MIN_SIMILARITY are in src/lib/constants/guide-search.ts)
src/lib/guide-search-slots.ts # AI guide search: reads search conditions out of chat messages
src/lib/guide-search-chat.ts  # AI guide search: decides what the chat asks next, then searches
src/emails/                 # React Email templates, one file per email
src/lib/validations/        # Zod schemas, one file per feature
src/lib/constants/          # option lists and status values from Figma → Constants,
                            # plus countries.ts and languages.ts (ISO codes + name helpers)
src/server/actions/         # Server Actions ('use server'), one file per feature
src/generated/prisma/       # generated Prisma client — never edit, git-ignored
src/proxy.ts                # Next 16 "proxy" (formerly middleware): optimistic auth redirects
```

## Code style

Prettier enforces formatting (`.prettierrc.json`). Always format with it — never hand-format.

- **No semicolons**, **single quotes** (double quotes in JSX attributes), **no trailing commas**,
  2-space indent, 100-char lines. Tailwind classes are auto-sorted by the Prettier plugin.
- Use the `@/` import alias (`@/components/...`, `@/lib/...`), not long relative paths.
- File names in `kebab-case.tsx`; components in `PascalCase`; functions/variables in `camelCase`.
- Named exports for components and helpers. Default exports only where a tool requires them
  (Next.js `page.tsx`/`layout.tsx`, and email templates in `src/emails/`).
- TypeScript strict: no `any`, no `@ts-ignore`. Derive types from Zod (`z.infer`) and Prisma.
- Use shadcn components from `@/components/ui` before writing custom UI. Use `cn()` from
  `@/lib/utils` to merge class names. Use theme tokens (`bg-background`, `text-muted-foreground`,
  `text-destructive`…) instead of raw colors.

## Typography

Text styles come from Figma (`Design_Koshy_v2` → `02_Foundations` → Typography). Write them with
the Tailwind classes below — there are no custom typography classes.

| Style       | Tailwind classes                | Size / line height | Use for                                  |
| ----------- | ------------------------------- | ------------------ | ---------------------------------------- |
| Display     | `text-3xl font-extrabold`       | 30px / 36px        | Big moments: badge unlocked, onboarding  |
| Heading 1   | `text-2xl font-bold`            | 24px / 32px        | Screen titles                            |
| Heading 2   | `text-xl font-bold`             | 20px / 28px        | Section titles                           |
| Heading 3   | `text-lg font-semibold`         | 18px / 28px        | Card titles, user names                  |
| Body        | `text-base font-normal`         | 16px / 24px        | Main reading text                        |
| Body strong | `text-base font-semibold`       | 16px / 24px        | Emphasis inside body text                |
| Body small  | `text-sm font-normal`           | 14px / 20px        | Secondary text, descriptions             |
| Button      | `text-base font-bold`           | 16px / 24px        | Buttons and main actions                 |
| Label       | `text-sm font-semibold`         | 14px / 20px        | Chips, tabs, form labels                 |
| Caption     | `text-xs font-medium`           | 12px / 16px        | Timestamps, meta info, badge counts, tab bar labels |
| Micro       | `text-2xs font-semibold`        | 10px / 14px        | Notification counts only                 |

- Use only these 11 styles. Change color with theme tokens, not with new sizes or weights.
- Keep it to 2–3 sizes per screen.
- Use sentence case for buttons and titles ("Send request", not "Send Request").
- `text-2xs` is our own size (defined in `src/app/globals.css`). Never use it for body text.
- If the Figma text styles change, update this table too.

## Responsive

- Mobile-first: Figma only has phone screens (390px). Write mobile styles without a prefix.
- Use only `sm:` (640px) to switch to the desktop layout. Don't use `md:`/`lg:`/`xl:` in
  user screens. Admin screens are laptop-only and don't need a mobile layout.

## Next.js conventions

- Server Components by default. Add `'use client'` only when you need state, effects, or
  browser APIs — and keep client components small.
- **Mutations go through Server Actions** in `src/server/actions/<feature>.ts`:
  1. parse `FormData` with a Zod schema from `src/lib/validations/` (`safeParse`)
  2. return `{ fieldErrors }` on validation failure (see `src/server/actions/auth.ts`)
  3. check the session with `requireSession()` if the action needs a logged-in user
  4. call Prisma, then `redirect()` or `revalidatePath()`
- Client forms use `useActionState` (see `src/components/auth/login-form.tsx`).
- Read data directly with Prisma in Server Components. Do not create API routes for data
  our own pages need; API routes are only for external callers/webhooks.
- `cacheComponents` is intentionally **off** in `next.config.ts`. Don't turn it on or add
  `'use cache'` directives without the team agreeing.
- Next 16 renamed `middleware.ts` → `proxy.ts`. Don't create a `middleware.ts`.

## Where does a new page / endpoint go? (recipes)

Every page lives in exactly one route group. Copy the closest existing example.

| I want to add…                       | Put it in                                     | Example to copy                  |
| ------------------------------------ | --------------------------------------------- | -------------------------------- |
| A page anyone can see                | `src/app/(public)/<name>/page.tsx`            | `(public)/about/page.tsx`        |
| A page only logged-in users can see  | `src/app/(protected)/<name>/page.tsx`         | `(protected)/traveler/(tabs)/profile/page.tsx` |
| A form that changes data             | Server Action in `src/server/actions/<feature>.ts` | `server/actions/auth.ts`    |
| An endpoint for external callers     | `src/app/api/<name>/route.ts`                 | `api/me/route.ts`                |

**Protected page checklist:**

1. Create it in `src/app/(protected)/<name>/page.tsx`.
2. First line of the component: `const session = await requireSession()`.
3. Add the path to `matcher` in `src/proxy.ts` (e.g. `'/events/:path*'`).
4. Optionally add a link to `src/components/layout/site-header.tsx` (inside the `session ?` branch).

**Protected Server Action:** first line is `const session = await requireSession()`. Use
`session.user.id` as the owner/author — never trust a user id sent from the form.

**Local guide pages and actions** (everything under `/local`, accept/decline…): use
`await requireLocalGuide()` instead of `requireSession()`. It sends users who aren't approved
(`localGuideStatus` isn't `APPROVED`) to `/verify-id`.

**Admin pages and actions** (everything under `/admin`): use
`await requireAdmin()`, in the layout **and** in every page and every admin Server Action. It
sends non-admins to `/not-authorized`. Admin actions live in `src/server/actions/admin.ts`.

**Showing a person's name:** `User.name` is the only name, on every screen and in every email
(select `{ name: true }`). The form field is called **Display name**. It's set at sign up (2–50
characters) and changed on Edit profile (`/profile/edit`); onboarding doesn't ask for it again.

**Protected API route:** use `getSession()` and return
`NextResponse.json({ error: 'Unauthorized' }, { status: 401 })` when it's `null`.
Never call `requireSession()` in a `route.ts` (it redirects to HTML instead of returning 401).

**Client Components:** `authClient.useSession()` is only for adapting the UI. Every real
permission check happens on the server.

## Authentication rules

- Server side: `getSession()` / `requireSession()` from `@/lib/session`.
  Client side: `authClient` from `@/lib/auth-client` (e.g. `authClient.useSession()`).
- **Every protected page and every protected Server Action must call `requireSession()`.**
  `src/proxy.ts` only checks that a cookie exists — it is not real protection.
  When you add a protected route, also add it to the `matcher` in `src/proxy.ts`.
- Never send password hashes or other users' private data to the client — use Prisma `select`.
- Don't rename or remove fields on the `User`, `Session`, `Account`, `Verification` models;
  Better Auth depends on them. Adding optional fields is fine.

## Email rules

- Send emails only from server code, with `sendEmail({ to, subject, react })` from `@/lib/email`.
  Never call Nodemailer or a provider SDK directly.
- One template per file in `src/emails/<name>.tsx`: **default export** a component built with
  `@react-email/components` (wrap it in `<Tailwind>` for styling), and add `.PreviewProps` with
  sample data so `npm run email:dev` can preview it. Copy `src/emails/verify-email.tsx`.
- Pass templates as `react: MyEmail({ ...props })` (a function call works in `.ts` files).
- Locally, emails go to Mailpit (http://localhost:8025) and never reach real inboxes. If
  `SMTP_HOST` is empty in development, emails are printed in the `npm run dev` terminal.
- Auth emails are configured in `src/lib/auth.ts`: `emailVerification.sendVerificationEmail`
  and `emailAndPassword.sendResetPassword`. Users must verify their email before they can log in.

## Data model

Full definitions with comments are in `prisma/schema.prisma`.

| Model                       | What it is                                                                    |
| --------------------------- | ----------------------------------------------------------------------------- |
| `User`                      | Better Auth account + our fields: `role`, `status`, `localGuideStatus` (+ rejection reason) |
| `UserProfile`               | 1:1 with `User`: nationality, bio, birth date, native + learning language codes, interest codes, location, specialty (local guides), photo URL or character code |
| `Meetup`                    | Request from a traveler to a local guide in a `Location` (city): trip dates, open proposal, then the agreed time, meeting point and practice language |
| `MeetupMessage`             | Chat message inside a meetup (sender, text, `createdAt`)                      |
| `Review`                    | One person's review of the other after a meetup: 1–5 `rating`, optional `comment`, `recipientRole` (TRAVELER / LOCAL_GUIDE) |
| `IdVerification`            | 1:1 with `User`: the ID details sent to become a local guide (legal name, birth date, nationality, ID type + number). Private |
| `Location`                  | A city where the app is available (name, country code, time zone), filled by the seed |
| `Session`, `Account`, `Verification` | Better Auth internals — don't use them directly                      |

**Roles and statuses** (three separate fields on `User`, all on `session.user`; users can't set
them themselves — change them only in trusted server code, e.g. an admin action):

| Field              | Values                                    | What it controls                                                |
| ------------------ | ----------------------------------------- | --------------------------------------------------------------- |
| `role`             | `USER`, `ADMIN`                           | `ADMIN` can use `/admin` (`requireAdmin()`)                     |
| `status`           | `ACTIVE`, `SUSPENDED`                     | `SUSPENDED` can't use the app (`requireSession()` blocks it)    |
| `localGuideStatus` | `NONE`, `PENDING`, `APPROVED`, `REJECTED` | Every user is a traveler; only `APPROVED` can use Local mode    |

- **Local guide application:** on `/verify-id`, a `NONE` user sends their ID details
  (legal name, date of birth, nationality, ID type, ID number) with `submitIdVerificationAction`.
  They need a city and a specialty on their profile first (the page asks for them: local guides
  are found by both). A `REJECTED` user sees the reason and the form again, prefilled, to apply again
  (`canSendIdForm()` in `src/lib/id-verification.ts`).
  They're saved in `IdVerification` and the status becomes `PENDING`. An admin sees them and
  approves or rejects on `/admin/id-reviews/[id]` (queue: `/admin/id-reviews`). Rejecting needs a
  reason (`localGuideRejectionReason`, shown to the user on `/verify-id`);
  `localGuideReviewedAt` records when. Approving or rejecting also emails the user
  (`src/emails/local-guide-approved.tsx` / `local-guide-rejected.tsx`; a failed email is only
  logged, the status change still happens). Admins can also turn Local mode off (back to `NONE`, which
  lets the user send the form again). `/verify-id` shows the form (`NONE`), "Review in
  progress" (`PENDING`), "You are verified!" (`APPROVED`) or the rejection reason + the form
  (`REJECTED`).
- **ID details are private:** only the user's own server code and admin pages read
  `IdVerification`. Never select it for other users' screens.
- **Discover and requests only include `APPROVED` + `ACTIVE` local guides.** Filter by both
  whenever you list or contact local guides.
- Labels for these values are in `src/lib/constants/user-statuses.ts`.
- Admins can't change their own role or status, so there's always at least one admin.
- `/admin/users/[id]` manages the **user** (status, role); `/admin/id-reviews/[id]` manages the
  **local guide application** (approve, reject, turn Local mode off). Both show the profile
  read-only: admins **can't edit** a user's profile or account name.
- The admin users list shows **mode** (Traveler only = `NONE`, Traveler + Local = anything else)
  and the **local guide application** status as separate columns and filters.
- `RESTRICTED` (read-only accounts) and `VERIFIER` (ID reviewers) may be added later.

**Modes:** the **mode** (`traveler` or `local`) is which side of the app the user is using right
now. It is **not in the database**: it lives in the `mode` cookie (30 days, `httpOnly`), set by
`chooseModeAction` on `/onboarding/mode` (also used by the top bar's "Switch to …" button, which goes to the other mode's home, and by `switchModeOnProfileAction`, the Traveler | Local toggle on My profile, which goes to the other mode's profile) and deleted on logout. It only becomes `local` for `APPROVED` local guides: anyone else with a profile is sent to `/verify-id` and the cookie doesn't change. Read it on the server with
`getMode()` from `@/lib/mode`. Don't confuse it with `localGuideStatus`, which is a permission
stored on the user — `/local` pages check it with `requireLocalGuide()`.

After login (and when a logged-in user opens an auth page), `getHomePath(userId)` decides where
to go. Use it instead of hardcoding a path:

- **admins** → `/admin/users` (the admin home; admins log in on the normal `/login` page)
- **no profile yet** → `/onboarding/mode` (first time only)
- **profile + mode cookie** → that mode's home (`/traveler/discover` or `/local/requests`)
- **profile, no mode cookie** (new device, cookie expired) → `/traveler/discover`

So users see the mode screen only once. **Onboarding:** after picking a mode, users without a
profile go to `/onboarding/traveler-profile` or `/onboarding/local-profile`. The steps are
Details → Interests → Choose your avatar → Preview (locals: Details → Area → Interests → …; locals
also write their specialty on the Interests step).
Details uses `<ProfileFields>`, the same inputs as Edit profile. Nothing is saved until **Save** on
Preview (**Edit** goes back to Details, keeping what was typed): `completeProfileSetupAction` saves
the profile with its avatar (and uploads the photo only then), then continues to `getHomePath()`. Locals who aren't approved
yet end up at `/verify-id` (via `requireLocalGuide()`), where they send their ID.
**Temporary:** while the ID is `PENDING`, that page also has a "Self-approve" button (`approveSelfAsLocalGuideAction`)
that sets `localGuideStatus: 'APPROVED'` for the user, so the team can skip the admin review
while developing. **Development only:** the button only shows with `npm run dev`, and the action
does nothing in production builds (`NODE_ENV !== 'development'`). Remove it when it's no longer needed.

**Interests** are a constant, not a table: `INTERESTS` in `src/lib/constants/profile-options.ts`
(code + label, e.g. `{ value: 'street-food', label: 'Street food' }`). Profiles store the codes in
`UserProfile.interestCodes`. Every profile needs **at least 3** (`MIN_INTERESTS`, checked by
`interestCodesSchema` in `profileSchema`, so every profile form must send `interestCodes`, one
value per selected interest, like the language lists). Show them with `getInterestLabels(codes)`
(same order everywhere). They show on the onboarding interests step, My profile, Discover cards,
the guide's profile (`/traveler/discover/[userId]`) and the request detail (`/local/requests/[id]`).
To add an interest, add it to `INTERESTS`; never rename or remove a code users may have saved.

**Profile photo or character:** a profile has **either** an uploaded photo (`UserProfile.photoUrl`)
**or** one of the 6 characters (`UserProfile.avatarCode`, codes in `AVATAR_CODES` from
`src/lib/constants/avatars.ts`, images in `public/avatars/<code>.png`), never both. Users choose on
onboarding's "Choose your avatar" step and on `/profile/edit-avatar` (linked only from Edit profile),
both with `<AvatarPicker>`. Saving (`saveAvatarAction` in `src/server/actions/profile-photo.ts`, or
`completeProfileSetupAction`) always sets the other field to `null` in the same `update`, and
deletes the old photo from Blob. When both are `null`, a default character is shown
(`getAvatarCode(userId, avatarCode)`). Photos go to **Vercel Blob** (a public store,
`@vercel/blob`, needs `BLOB_READ_WRITE_TOKEN`) and only their URL is saved. Rules: JPEG, PNG or
WebP, up to 2 MB (`MAX_IMAGE_BYTES`, to save Blob storage on the free plan), and the server checks
the file's first bytes, not just the type the browser sends (`prepareAvatar()` in
`src/lib/profile-photo.ts`). Server Actions accept up to 3 MB (`serverActions.bodySizeLimit` in
`next.config.ts`). Show it with `<ProfilePhoto photoUrl character>` where `character` is
`getAvatarCode(user.id, profile.avatarCode)`. It shows wherever a person's avatar does: Discover
cards, the guide's profile, request and meetup lists, details and chats (`<PersonSummary>` /
`<MeetupCard>` / `<LocalGuideCard>` take `photoUrl` + `character`: select `profile.photoUrl` and
`profile.avatarCode`), My profile, Edit profile and the admin user and ID review pages. Locally,
uploads go to the same Blob store as production, but under `development/` (the path starts with
`VERCEL_ENV`: `production/`, `preview/` or `development/`): use small test images.

**Meetup lifecycle** (`MeetupStatus`):

```
PENDING ──accept──► IN_TALKS ──time agreed──► SCHEDULED ──both "We met!"──► COMPLETED
   │                   │                          │
   ▼                   ▼                          ▼
REFUSED             CANCELED                   CANCELED   (the traveler can also cancel PENDING)
```

1. **Request** (`PENDING`): from `/traveler/discover/[userId]` the traveler sends the dates of
   their trip (`availableFrom`/`availableUntil`: when they're in town, **not** the meetup date) and
   a first message (`requestMeetupAction`). No time, place or language yet. Only the **local
   guide** accepts or declines it.
2. **In talks** (`IN_TALKS`): they chat to agree on a time and place.
3. **Proposal**: either person proposes a date, time, `meetingPoint` and the **language to
   practice** ("Set meetup time" in the chat, `proposeMeetupTimeAction`). The language must be
   one that one of them speaks natively (`meetupLanguageCodes()`). It's stored in the
   `proposed...` fields: **one open proposal at a time**, a new one replaces it, and it stops
   being valid once its time has passed (`hasOpenProposal()`). Only the **other** person can
   accept it.
4. **Scheduled** (`SCHEDULED`): accepting (`acceptMeetupTimeAction`) copies the proposal into
   `scheduledFor` + `meetingPoint` + `practiceLanguageCode` (null until then). Either person can still propose a new time; the meetup keeps
   the old one until the new one is accepted.
5. **"We met!"**: after `scheduledFor`, each person confirms the meetup happened on their own
   (`travelerCompletedAt`, `localGuideCompletedAt`). When both are set, the meetup becomes
   `COMPLETED`; the later of the two is when it was completed. See `markMeetupAsMetAction`.

- **Cancel** (`cancelMeetupAction`, sets `canceledAt` + `canceledById`): either person while
  `IN_TALKS`, or while `SCHEDULED` until `scheduledFor` (after that, "We met!" or a new time are
  the only next steps); only the traveler while `PENDING` (the guide declines instead).
- Every status change must also set its timestamp (`acceptedAt`, `scheduledAt`, `refusedAt`,
  `canceledAt`). `invitedAt` is set when the meetup is created.
- Naming: `...At` fields record **when something happened**. `scheduledFor` is **when the meetup
  will take place**: it's `null` until the meetup is `SCHEDULED`. A `PENDING` request whose
  `availableUntil` day has passed is **expired** (`isExpiredRequest()`): it can't be accepted,
  `/local/requests` hides it and travelers see it under "Expired requests".
- **Time zones:** meetup times are typed and shown **in the meetup city's time zone**
  (`Location.timeZone`, e.g. `"America/Vancouver"`), never the server's or the browser's. Convert
  form input with `zonedDateTimeToDate()` from `@/lib/time-zones` and show times with
  `formatMeetupTime()` from `@/lib/format` ("… 3:00 PM (Vancouver time)"). Date-only fields
  (`availableFrom/Until`) are `@db.Date`: use `toDateString()` / `fromDateString()` /
  `formatDate()`.
- `travelerId` and `localGuideId` must be different users, and the local guide must have
  `localGuideStatus: 'APPROVED'` and `status: 'ACTIVE'`. Check these in the Server Action — the
  database doesn't. `requestMeetupAction` also checks there's no other `PENDING` request between
  the same two people (expired ones don't count).
- **Chat:** only the meetup's traveler and local guide can read or send `MeetupMessage`s. The
  traveler's first message is sent with the request (list screens show it as an excerpt). No
  other messages can be sent while the request is `PENDING` (`canChat()`), and the chat closes
  when a meetup is `REFUSED` or `CANCELED`. Travelers chat on `/traveler/meetups/[id]/chat`.
- **Live chat (polling):** an open chat page reloads its server data every 4 seconds
  (`<AutoRefresh>` from `src/components/layout/auto-refresh.tsx`, which calls `router.refresh()`), so
  new messages, proposals and status changes show up without a manual refresh. It pauses while
  the tab is hidden and keeps what the user is typing. No WebSockets: polling is simpler and
  enough for a two-person chat.
- **Traveler screens:** `/traveler/meetups` has two tabs. **Upcoming** shows `PENDING`, `IN_TALKS`
  and `SCHEDULED`. **Past** (`?tab=past`) shows `COMPLETED`, `REFUSED`, `CANCELED` and expired
  requests. Their detail page has "Meet again" (the guide's profile, to send a new request).
  `/traveler/meetups/[id]` is the detail (no tab bar).
- **Local screens:** `/local/requests` lists new requests (Accept / Decline). `/local/requests/[id]`
  is the detail; Decline opens a sheet with an optional quick note (`DECLINE_NOTES`, only sent in
  the email). Accepting goes to `/local/requests/[id]/accepted`. `/local/meetups` has the same
  **Upcoming** (`IN_TALKS`, `SCHEDULED`) / **Past** (`COMPLETED`, `REFUSED`, `CANCELED`) tabs;
  `/local/meetups/[id]` is the detail and `/local/meetups/[id]/chat` the chat.
- **Withdraw:** whoever proposed a time can take it back before it's confirmed
  (`withdrawMeetupTimeAction`); a scheduled meetup keeps its current time.
- Meetup Server Actions live in `src/server/actions/meetups.ts`; queries and rule helpers
  (`canCancel`, `canProposeTime`, `canMarkAsMet`…) in `src/lib/meetups.ts`. Every query filters
  by the logged-in user's id, so users only ever see their own meetups. Status labels are in
  `src/lib/constants/meetup-statuses.ts`.

**Meetup emails** (`src/lib/meetup-emails.ts`, sent by the meetup actions after saving; a failed
email is only logged). They use `User.name` and never show anyone's email address:

| When                                  | To                 | Template                       |
| ------------------------------------- | ------------------ | ------------------------------ |
| Traveler sends a request              | Local guide        | `meetup-requested.tsx`         |
| Local guide accepts                   | Traveler           | `meetup-request-accepted.tsx`  |
| Local guide declines                  | Traveler           | `meetup-request-declined.tsx`  |
| Someone proposes a time               | The other person   | `meetup-time-proposed.tsx`     |
| A proposal is accepted (scheduled)    | Both               | `meetup-scheduled.tsx`         |
| Someone cancels                       | The other person   | `meetup-canceled.tsx`          |

No emails yet for chat messages, expired requests or reminders (those need a scheduled job).

**Reviews** (`Review`, `src/lib/reviews.ts`, action `createReviewAction` in
`src/server/actions/reviews.ts`):

- After a meetup, the **traveler reviews the local guide** and the **local guide reviews the
  traveler**: 1–5 stars and an optional comment (up to 400 characters, `reviewSchema`).
- **One review per person per meetup** (`@@unique([meetupId, authorId])`). Meeting again is a new
  meetup, so they can review each other again.
- A user can review **as soon as they pressed "We met!"**, even if the other person hasn't yet
  (`canWriteReview()`). Reviews can't be edited or deleted for now.
- Ratings and review lists include **every review a person received**, whichever mode they were
  in. Each review still stores `recipientRole` (the side the recipient was on), in case we split
  them later. Use `getReviewStats()` / `getReviewStatsForUsers()` (average + count, one query for
  a whole list) and `getReviewsReceived()`; never compute averages by hand.
- Where they show up:

| Screen                                         | What                                                     |
| ---------------------------------------------- | -------------------------------------------------------- |
| `/traveler/discover`                           | Each guide's average + count                             |
| `/traveler/discover/[userId]` (+ `/reviews`)   | The guide's average, count, newest reviews (+ all)       |
| `/local/requests/[id]` (+ `/reviews`)          | The traveler's average + count (+ all their reviews)     |
| `/traveler/meetups`, `/local/meetups` (Past)   | "Review given" / "Review received" chips                 |
| `/traveler/meetups/[id]`, `/local/meetups/[id]` | "Write a review" button, and both reviews of the meetup |
| `/{traveler,local}/meetups/[id]/review`        | The form (or the review, if already written)             |
| `/traveler/profile`, `/local/profile`          | The user's own average + count, link to their reviews    |
| `/traveler/reviews`, `/local/reviews`          | Every review the user received (same list in both modes) |

**Badges** (`src/lib/constants/badges.ts`, `src/lib/badges.ts`):

- Badges are calculated from existing data. Only `COMPLETED` meetups count (both people pressed
  "We met!"), whether the user writes a review or not. Count each distinct country, nationality
  or practice language once per person.
  Use the meetup's location country, the traveler's profile nationality and the meetup's agreed
  practice language. Account age counts whole months from `User.createdAt`.
- Role refers to the side the user was on in each meetup. Switching modes shows the same badges.
  Every badge is locked until Bronze. All badges are always shown, to the user and to others:
  both profiles, the guide's profile and the local request detail show every badge, including
  locked ones. Discover shows up to three earned badges, highest tier first, via
  `getBadgeProgressForUsers()`.
- `/badges` shows the user's six badges with their current tier and a progress bar to the next
  one. `/traveler/discover/[userId]/badges` is the guide's full list, read-only. Nothing is
  stored: badges are always calculated, with no database fields of their own.

| Badge                 | Who earns it | What it counts                 | Bronze | Silver | Gold   | Platinum | Diamond |
| --------------------- | ------------ | ------------------------------ | ------ | ------ | ------ | -------- | ------- |
| I know the way        | Local guide  | Meetups as a guide             | 1      | 3      | 5      | 7        | 10      |
| Show me the way       | Traveler     | Meetups as a traveler          | 1      | 3      | 5      | 7        | 10      |
| Citizen of the world  | Traveler     | Countries visited for meetups  | 2      | 3      | 5      | 7        | 10      |
| Host of the nations   | Local guide  | Nationalities of travelers met | 3      | 6      | 10     | 15       | 20      |
| Been here for a while | Both         | Account age                    | 1 mo   | 6 mo   | 1 year | 3 years  | 5 years |
| Let’s talk            | Both         | Languages practiced            | 2      | 3      | 4      | 5        | 6       |

**Profile location:** `UserProfile.locationId` is where the user is based. It's **required for
local guides and for users setting up local mode** (travelers find guides by location), and not
shown to travelers. The database allows `null`, so the profile Server Actions enforce it with
`needsLocation()` from `@/lib/mode`. Users change it on `/profile/area`
(`saveHomeAreaAction`); Edit profile (`/profile/edit`) sends the current one unchanged.

**Specialty:** `UserProfile.specialty` is what a local guide can show travelers, in English
(20–400 characters, `specialtySchema`). The AI guide search finds guides by it. Like the location,
it's **required for local guides and users setting up local mode** (`needsLocation()`), and not
shown to travelers. Users write it on onboarding's Interests step, Edit profile, or
`/profile/specialty` (`saveSpecialtyAction`, which `/verify-id` asks for before the ID
form). Saving a changed specialty deletes its old embeddings in the same transaction and embeds
the new text after the response (`embedSpecialtyAfterResponse()` with `after()`, in
`src/lib/specialty-embeddings.ts`). If the gateway is down, the error is only logged: the guide
can still be found by interests, the next save embeds it again, and `npm run embeddings:sync`
embeds every specialty that has no embedding.

**Countries and languages** are **not database tables**. They are constants in
`src/lib/constants/countries.ts` and `languages.ts` (ISO codes like `"BR"` and `"pt"`). The
database stores only the codes (`nationalityCode`, `countryCode`, and `String[]` lists of language
codes), so it
can't reject an unknown code — validate every code in Zod with `z.enum(COUNTRY_CODES)` /
`z.array(z.enum(LANGUAGE_CODES))`. Show names with `getCountryName(code)` / `getLanguageName(code)`,
and use `COUNTRIES` / `LANGUAGES` for select options.
**Only build these names in Server Components** and pass them to Client Components as props:
`Intl.DisplayNames` can return different names in Node and the browser (e.g. "Falkland Islands"),
which causes hydration errors. See `src/app/(protected)/profile/edit/page.tsx`.

**Profile languages:** `UserProfile.nativeLanguageCodes` are languages the user speaks natively,
`learningLanguageCodes` are languages they are learning (no levels). A language can't be in both
lists — check it in the Zod schema. Use Prisma's list filters to match people, e.g. guides who
speak a language I'm learning natively:
`where: { nativeLanguageCodes: { hasSome: myLearningLanguageCodes } }` (or `has: 'pt'` for one).
`Meetup.practiceLanguageCode` is separate: the one language practiced at that meetup, agreed
with the time (null until the meetup is scheduled).

**Locations** are a table, filled from `prisma/seed-data/locations.ts` by `npm run db:seed`.
Each has an IANA `timeZone`. `/traveler/discover` filters guides by country, then location.

**AI guide search** (`/traveler/discover/ask`, the "Ask Local Buddy" button on Discover): a chat
that asks the traveler for what the search needs (slot filling), then searches.

- **Slots** (`GuideSearchSlots` in `src/lib/validations/guide-search.ts`): required = country
  (taken from the `discoverLocation` cookie, changeable in the chat; the chat never writes the
  cookie), city (one or more, or anywhere in the country) and what they want to do (`topic`).
  Optional = interests, age, a language the guide is learning, minimum rating. We can't search by
  gender, job or experience: the chat says so (`UNSUPPORTED_CONDITIONS`).
- **Who decides what:** the chat model only reads conditions out of each message
  (`extractSlotChanges()` in `src/lib/guide-search-slots.ts`, a JSON answer; names and codes not in
  our lists are dropped). The app decides what to ask next with fixed texts and chips
  (`continueGuideSearch()` in `src/lib/guide-search-chat.ts`). Tapping a chip doesn't call the chat
  model. The client keeps the slots and sends them back each turn (`sendGuideSearchTurnAction`,
  validated with Zod); nothing is saved.
- **Search** (`findGuideCandidates()` in `src/lib/guide-search.ts`): approved + active guides in the
  cities, filtered by age, learning language and rating, then those whose `specialty` embedding has
  a score of at least `MIN_SIMILARITY` (cosine similarity in TypeScript, no pgvector) **or** whose
  interests match (up to `MAX_CANDIDATES`, specialty matches first). If the cities have none, it
  searches the whole country and says so. Then the chat model picks the ones that really match
  (`chooseGuides()`, always in English); if that fails, it shows the best `FALLBACK_GUIDE_COUNT`.
- **Gateway down:** the page checks the gateway first (`isGatewayAvailable()`, `GET /models`, 3 s).
  If it's down, or any call fails during the chat, the chat shows "Sorry, Local Buddy isn't
  available right now" and closes.
- Tune it with the constants and prompts in `src/lib/constants/guide-search.ts`; try it with
  `npm run search:try` (search) and `npm run slots:try` (reading conditions from messages).

**Admin user:** the seed also creates a verified `ADMIN` account (default
`admin@localbuddies.online` / `admin`, overridable with `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`).
Use it to test admin screens. Never hardcode admin checks by email — check `session.user.role`.

**Demo data:** on a **local** database (`localhost`), the seed also adds demo users and meetups
from `prisma/seed-data/demo.ts`, all with the password `123` (listed on `/login` on localhost). Local guides:
`emma@example.com` (has requests and meetups in every status), `lucas@example.com` (proposed a
time to Yuki), `priya@example.com` (chatting with Sofía, no time yet). Local guide applications: `noah@example.com` (`PENDING`) and
`olivia@example.com` (`REJECTED`). Travelers: `yuki@example.com`, `bruno@example.com`,
`sofia@example.com`. Completed demo meetups have reviews; Yuki (meetup with Emma) and Lucas
(meetup with Bruno) still have one to write, and so does Emma for her meetup with Bruno. Re-running
the seed resets the demo users' statuses and the demo meetups (status, dates, chat, reviews). It never runs against Neon.
`DEMO_GUIDES` (same file) adds 5 more approved local guides in every location, each with a
`specialty`, for the AI guide search: `guide-<location>-<1-5>@example.com` (e.g.
`guide-tokyo-1@example.com`, same password). They aren't listed on `/login` and have no meetups.
The seed doesn't call the LLM gateway: run `npm run embeddings:sync` after it so the AI guide search
can find them. When the seed changes a `specialty`, it deletes that profile's old embeddings.

## Database rules

- Local dev needs any Postgres reachable through `DATABASE_URL` in `.env`: either the Docker
  one (`npm run db:up`) or the developer's own install. Docker is not mandatory.

- Change `prisma/schema.prisma`, then run `npm run db:migrate -- --name <what_changed>`.
  Commit the schema **and** the new folder in `prisma/migrations/` together.
- Never edit or delete a migration that is already on `main`. Never use `prisma db push`.
- Import Prisma only via `import { prisma } from '@/lib/prisma'` (server code only).
- Model names in `PascalCase` singular, fields in `camelCase`, map tables with `@@map("snake_case")`.
- New app models use `id String @id @default(cuid())` plus `createdAt`/`updatedAt`.
- After seeding changes (e.g. a new location), run `npm run db:seed` locally and mention it
  in the PR so production gets seeded too.

## Environment variables

- Real values live in `.env` (git-ignored). Every new variable must also be added to
  `.env.example` with a comment explaining it. Never commit secrets.
- Server-only secrets must not start with `NEXT_PUBLIC_`.
- `BLOB_READ_WRITE_TOKEN` / `BLOB_STORE_ID`: Vercel Blob, for profile photos. Without them the app
  works, but uploading a photo shows an error.
- `LLM_GATEWAY_URL` / `LLM_GATEWAY_API_KEY`: our LLM gateway (OpenAI-compatible), for the AI guide
  search. Call it only through `src/lib/llm-gateway.ts`. Check it with `npm run llm:check`.
- `LLM_GATEWAY_REQUESTED_BY` (optional): every gateway request sends an `X-Gateway-Tag` header so
  the gateway's logs show who sent it (`getGatewayTag()`). Production builds send `user:<User.id>`
  (or `system` when no user is logged in); everything else (`npm run dev`, scripts) sends
  `dev:<this value>`, or `dev:<your computer's user name>` when it's empty.

## Before you say a task is done

1. `npm run format`
2. `npm run check` passes (Prettier + ESLint + TypeScript)
3. If you changed the schema, a migration exists and `npm run build` still works
4. Don't add new dependencies without saying so and explaining why

## Git workflow

Follow this whenever you create branches, commits or PRs for a teammate. The human version is in
the "Git workflow" section of `README.md`.

1. **Never commit or push to `main`.** If you're on `main`, first update it (`git switch main && git pull`)
   and create a branch: `feat/<thing>`, `fix/<thing>` or `chore/<thing>` (short, kebab-case).
2. **Commits:** small and focused, message prefixed like the branch type, e.g.
   `feat: add event list page`, `fix: show error when login fails`. Commit schema changes
   together with their migration folder.
3. **Before pushing:** `npm run format`, then `npm run check` must pass.
4. **Push** with `git push -u origin <branch>` and **open a PR into `main`**
   (`gh pr create --base main`). Fill in every section of `.github/pull_request_template.md`:
   - **What** changed (bullet list, user-facing first)
   - **Why** (the feature/bug it addresses)
   - **How to test** (exact steps or URLs)
   - **Notes for reviewers**: new env variables, migrations, new dependencies, risky parts,
     screenshots for UI changes
5. To update an open PR, push more commits to the same branch. Don't open a second PR.
6. Never force-push to a branch someone else is working on, and never merge a PR yourself
   unless the teammate asks — a teammate reviews and approves first.

<!-- The block below is managed by Next.js (`next dev` re-adds it). Leave it as is. -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
