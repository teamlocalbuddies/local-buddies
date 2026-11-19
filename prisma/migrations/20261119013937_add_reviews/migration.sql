-- CreateEnum
CREATE TYPE "ReviewRole" AS ENUM ('TRAVELER', 'LOCAL_GUIDE');

-- CreateTable
CREATE TABLE "review" (
    "id" TEXT NOT NULL,
    "meetupId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "recipientId" TEXT NOT NULL,
    "recipientRole" "ReviewRole" NOT NULL,
    "rating" INTEGER NOT NULL,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "review_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "review_recipientId_recipientRole_idx" ON "review"("recipientId", "recipientRole");

-- CreateIndex
CREATE UNIQUE INDEX "review_meetupId_authorId_key" ON "review"("meetupId", "authorId");

-- AddForeignKey
ALTER TABLE "review" ADD CONSTRAINT "review_meetupId_fkey" FOREIGN KEY ("meetupId") REFERENCES "meetup"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review" ADD CONSTRAINT "review_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "review" ADD CONSTRAINT "review_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

