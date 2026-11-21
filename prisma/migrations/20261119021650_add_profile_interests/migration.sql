-- Interests on the profile (codes from INTERESTS in src/lib/constants/profile-options.ts).
-- Existing profiles start with none; users add at least 3 the next time they save their profile.
ALTER TABLE "user_profile" ADD COLUMN     "interestCodes" TEXT[] DEFAULT ARRAY[]::TEXT[];
