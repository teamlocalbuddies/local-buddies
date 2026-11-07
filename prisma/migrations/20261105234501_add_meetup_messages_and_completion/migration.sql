-- A meetup now has one practice language instead of a list of languages.
-- Edited by hand so existing meetups keep their first language (or "en" if they had none)
-- instead of failing on the new required column.
ALTER TABLE "meetup" ADD COLUMN "practiceLanguageCode" TEXT;
UPDATE "meetup" SET "practiceLanguageCode" = COALESCE("languageCodes"[1], 'en');
ALTER TABLE "meetup" ALTER COLUMN "practiceLanguageCode" SET NOT NULL;
ALTER TABLE "meetup" DROP COLUMN "languageCodes";

-- "We met!" confirmations, one per user.
ALTER TABLE "meetup" ADD COLUMN "travelerCompletedAt" TIMESTAMP(3),
ADD COLUMN "localGuideCompletedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "meetup_message" (
    "id" TEXT NOT NULL,
    "meetupId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "meetup_message_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "meetup_message_meetupId_createdAt_idx" ON "meetup_message"("meetupId", "createdAt");

-- AddForeignKey
ALTER TABLE "meetup_message" ADD CONSTRAINT "meetup_message_meetupId_fkey" FOREIGN KEY ("meetupId") REFERENCES "meetup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meetup_message" ADD CONSTRAINT "meetup_message_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
