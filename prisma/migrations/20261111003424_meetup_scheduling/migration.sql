-- Meetup scheduling: requests send a date range, the time is agreed later (IN_TALKS → SCHEDULED).
-- Hand-edited so existing meetups keep their data (see the UPDATE statements).

-- 1. Statuses. Old ACCEPTED meetups already have a date, so they become SCHEDULED.
ALTER TYPE "MeetupStatus" RENAME VALUE 'ACCEPTED' TO 'SCHEDULED';
ALTER TYPE "MeetupStatus" ADD VALUE 'IN_TALKS' BEFORE 'SCHEDULED';

-- 2. Every location gets a time zone. Known cities get theirs; the seed sets the others.
ALTER TABLE "location" ADD COLUMN "timeZone" TEXT NOT NULL DEFAULT 'UTC';
UPDATE "location" SET "timeZone" = 'America/Vancouver' WHERE "name" = 'Vancouver';
UPDATE "location" SET "timeZone" = 'America/Toronto' WHERE "name" = 'Toronto';
ALTER TABLE "location" ALTER COLUMN "timeZone" DROP DEFAULT;

-- 3. New meetup columns. The date range is filled from the old date before it becomes required.
ALTER TABLE "meetup" ADD COLUMN     "availableFrom" DATE,
ADD COLUMN     "availableUntil" DATE,
ADD COLUMN     "canceledById" TEXT,
ADD COLUMN     "meetingPoint" TEXT,
ADD COLUMN     "proposedAt" TIMESTAMP(3),
ADD COLUMN     "proposedById" TEXT,
ADD COLUMN     "proposedFor" TIMESTAMP(3),
ADD COLUMN     "proposedMeetingPoint" TEXT,
ADD COLUMN     "scheduledAt" TIMESTAMP(3),
ALTER COLUMN "scheduledFor" DROP NOT NULL;

UPDATE "meetup" SET "availableFrom" = "scheduledFor"::date, "availableUntil" = "scheduledFor"::date;
ALTER TABLE "meetup" ALTER COLUMN "availableFrom" SET NOT NULL,
ALTER COLUMN "availableUntil" SET NOT NULL;

-- 4. scheduledFor now means "the agreed time": keep it only for meetups that were accepted.
UPDATE "meetup" SET "scheduledAt" = "acceptedAt" WHERE "acceptedAt" IS NOT NULL;
UPDATE "meetup" SET "scheduledFor" = NULL WHERE "acceptedAt" IS NULL;

-- AddForeignKey
ALTER TABLE "meetup" ADD CONSTRAINT "meetup_proposedById_fkey" FOREIGN KEY ("proposedById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meetup" ADD CONSTRAINT "meetup_canceledById_fkey" FOREIGN KEY ("canceledById") REFERENCES "user"("id") ON DELETE SET NULL ON UPDATE CASCADE;
