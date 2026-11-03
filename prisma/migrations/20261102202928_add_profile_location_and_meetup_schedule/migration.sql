/*
  Warnings:

  - Added the required column `scheduledFor` to the `meetup` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "meetup" ADD COLUMN     "scheduledFor" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "user_profile" ADD COLUMN     "locationId" TEXT;

-- CreateIndex
CREATE INDEX "meetup_scheduledFor_idx" ON "meetup"("scheduledFor");

-- CreateIndex
CREATE INDEX "user_profile_locationId_idx" ON "user_profile"("locationId");

-- AddForeignKey
ALTER TABLE "user_profile" ADD CONSTRAINT "user_profile_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "location"("id") ON DELETE SET NULL ON UPDATE CASCADE;
