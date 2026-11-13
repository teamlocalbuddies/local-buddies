-- CreateEnum
CREATE TYPE "LocalGuideStatus" AS ENUM ('NONE', 'PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "UserStatus" AS ENUM ('ACTIVE', 'SUSPENDED');

-- AlterTable
ALTER TABLE "user" ADD COLUMN "localGuideRejectionReason" TEXT,
ADD COLUMN "localGuideReviewedAt" TIMESTAMP(3),
ADD COLUMN "localGuideStatus" "LocalGuideStatus" NOT NULL DEFAULT 'NONE',
ADD COLUMN "status" "UserStatus" NOT NULL DEFAULT 'ACTIVE';

-- Edited by hand: existing local guides (isLocalGuide = true) keep their access as APPROVED,
-- before the old column is dropped.
UPDATE "user" SET "localGuideStatus" = 'APPROVED' WHERE "isLocalGuide" = true;

ALTER TABLE "user" DROP COLUMN "isLocalGuide";
