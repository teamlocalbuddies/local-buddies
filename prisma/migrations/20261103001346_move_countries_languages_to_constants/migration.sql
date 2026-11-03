-- DropForeignKey
ALTER TABLE "_MeetupLanguages" DROP CONSTRAINT "_MeetupLanguages_A_fkey";

-- DropForeignKey
ALTER TABLE "_MeetupLanguages" DROP CONSTRAINT "_MeetupLanguages_B_fkey";

-- DropForeignKey
ALTER TABLE "_UserProfileLanguages" DROP CONSTRAINT "_UserProfileLanguages_A_fkey";

-- DropForeignKey
ALTER TABLE "_UserProfileLanguages" DROP CONSTRAINT "_UserProfileLanguages_B_fkey";

-- DropForeignKey
ALTER TABLE "location" DROP CONSTRAINT "location_countryCode_fkey";

-- DropForeignKey
ALTER TABLE "user_profile" DROP CONSTRAINT "user_profile_nationalityCode_fkey";

-- AlterTable
ALTER TABLE "meetup" ADD COLUMN     "languageCodes" TEXT[];

-- AlterTable
ALTER TABLE "user_profile" ADD COLUMN     "languageCodes" TEXT[];

-- DropTable
DROP TABLE "_MeetupLanguages";

-- DropTable
DROP TABLE "_UserProfileLanguages";

-- DropTable
DROP TABLE "country";

-- DropTable
DROP TABLE "language";

