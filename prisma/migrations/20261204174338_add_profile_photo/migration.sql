-- Profile photo: the public URL of the image in Vercel Blob (null = no photo).
-- AlterTable
ALTER TABLE "user_profile" ADD COLUMN     "photoUrl" TEXT;

