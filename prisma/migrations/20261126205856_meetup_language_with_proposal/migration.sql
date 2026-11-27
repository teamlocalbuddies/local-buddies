-- The practice language is now agreed with the time and place (proposedLanguageCode), so it
-- is empty until a proposal is accepted. Existing meetups keep the language they already have.
-- AlterTable
ALTER TABLE "meetup" ADD COLUMN     "proposedLanguageCode" TEXT,
ALTER COLUMN "practiceLanguageCode" DROP NOT NULL;

