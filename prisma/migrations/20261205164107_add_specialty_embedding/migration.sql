-- CreateTable
CREATE TABLE "specialty_embedding" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "embedding" DOUBLE PRECISION[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "specialty_embedding_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "specialty_embedding_profileId_model_key" ON "specialty_embedding"("profileId", "model");

-- AddForeignKey
ALTER TABLE "specialty_embedding" ADD CONSTRAINT "specialty_embedding_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "user_profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
