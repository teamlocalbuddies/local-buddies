-- Split the profile's languages into native and learning languages.
-- Existing codes are kept as native languages (renamed, not dropped, so no data is lost).
ALTER TABLE "user_profile" RENAME COLUMN "languageCodes" TO "nativeLanguageCodes";

ALTER TABLE "user_profile" ADD COLUMN "learningLanguageCodes" TEXT[];
