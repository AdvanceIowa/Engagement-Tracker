-- CreateEnum
CREATE TYPE "FieldInputType" AS ENUM ('TEXT', 'TEXTAREA', 'NUMBER', 'DATE', 'BOOLEAN', 'SELECT');

-- CreateTable
CREATE TABLE "Industry" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Industry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CategoryField" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "inputType" "FieldInputType" NOT NULL DEFAULT 'TEXT',
    "required" BOOLEAN NOT NULL DEFAULT false,
    "options" TEXT[],
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CategoryField_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Faculty" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "area" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),

    CONSTRAINT "Faculty_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_EngagementToProgram" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_EngagementToProgram_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateTable
CREATE TABLE "_FacultyToSpeakingDetails" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_FacultyToSpeakingDetails_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Industry_name_key" ON "Industry"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Category_key_key" ON "Category"("key");

-- CreateIndex
CREATE UNIQUE INDEX "Category_name_key" ON "Category"("name");

-- CreateIndex
CREATE UNIQUE INDEX "CategoryField_categoryId_key_key" ON "CategoryField"("categoryId", "key");

-- CreateIndex
CREATE INDEX "Faculty_name_idx" ON "Faculty"("name");

-- CreateIndex
CREATE INDEX "_EngagementToProgram_B_index" ON "_EngagementToProgram"("B");

-- CreateIndex
CREATE INDEX "_FacultyToSpeakingDetails_B_index" ON "_FacultyToSpeakingDetails"("B");

-- AddForeignKey
ALTER TABLE "CategoryField" ADD CONSTRAINT "CategoryField_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EngagementToProgram" ADD CONSTRAINT "_EngagementToProgram_A_fkey" FOREIGN KEY ("A") REFERENCES "Engagement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EngagementToProgram" ADD CONSTRAINT "_EngagementToProgram_B_fkey" FOREIGN KEY ("B") REFERENCES "Program"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_FacultyToSpeakingDetails" ADD CONSTRAINT "_FacultyToSpeakingDetails_A_fkey" FOREIGN KEY ("A") REFERENCES "Faculty"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_FacultyToSpeakingDetails" ADD CONSTRAINT "_FacultyToSpeakingDetails_B_fkey" FOREIGN KEY ("B") REFERENCES "SpeakingDetails"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Seed lookup rows that replace the removed OrganizationType enum
INSERT INTO "Industry" ("id", "name", "updatedAt") VALUES
  (gen_random_uuid()::text, 'ESOP', CURRENT_TIMESTAMP),
  (gen_random_uuid()::text, 'Family Owned', CURRENT_TIMESTAMP),
  (gen_random_uuid()::text, 'Privately Owned', CURRENT_TIMESTAMP),
  (gen_random_uuid()::text, 'Other', CURRENT_TIMESTAMP);

-- Seed lookup rows that replace the removed EngagementType enum
INSERT INTO "Category" ("id", "key", "name", "updatedAt") VALUES
  (gen_random_uuid()::text, 'SPEAKING', 'Speaking', CURRENT_TIMESTAMP),
  (gen_random_uuid()::text, 'ORGANIZATIONAL', 'Organizational', CURRENT_TIMESTAMP),
  (gen_random_uuid()::text, 'BUSINESS_ASSISTANCE', 'Business Assistance', CURRENT_TIMESTAMP);

-- AlterTable: Organization, backfilling industryId from the legacy type column before dropping it
ALTER TABLE "Organization" ADD COLUMN "industryId" TEXT;

UPDATE "Organization" o
SET "industryId" = i."id"
FROM "Industry" i
WHERE o."type"::text = CASE i."name"
    WHEN 'ESOP' THEN 'ESOP'
    WHEN 'Family Owned' THEN 'FAMILY_OWNED'
    WHEN 'Privately Owned' THEN 'PRIVATELY_OWNED'
    WHEN 'Other' THEN 'OTHER'
  END;

ALTER TABLE "Organization" DROP COLUMN "type";

-- CreateIndex
CREATE INDEX "Organization_industryId_idx" ON "Organization"("industryId");

-- AddForeignKey
ALTER TABLE "Organization" ADD CONSTRAINT "Organization_industryId_fkey" FOREIGN KEY ("industryId") REFERENCES "Industry"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- DropEnum
DROP TYPE "OrganizationType";

-- DropForeignKey
ALTER TABLE "Engagement" DROP CONSTRAINT "Engagement_programId_fkey";

-- DropIndex
DROP INDEX "Engagement_programId_idx";

-- DropIndex
DROP INDEX "Engagement_type_idx";

-- AlterTable: Engagement has no rows yet, so programId/type can be dropped and categoryId added as NOT NULL directly
ALTER TABLE "Engagement" DROP COLUMN "programId",
DROP COLUMN "type",
ADD COLUMN     "categoryId" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "Engagement_categoryId_idx" ON "Engagement"("categoryId");

-- AddForeignKey
ALTER TABLE "Engagement" ADD CONSTRAINT "Engagement_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- DropEnum
DROP TYPE "EngagementType";
