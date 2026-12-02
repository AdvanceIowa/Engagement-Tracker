-- CreateTable
CREATE TABLE "_ContactToEngagement" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_ContactToEngagement_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_ContactToEngagement_B_index" ON "_ContactToEngagement"("B");

-- AddForeignKey
ALTER TABLE "_ContactToEngagement" ADD CONSTRAINT "_ContactToEngagement_A_fkey" FOREIGN KEY ("A") REFERENCES "Contact"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_ContactToEngagement" ADD CONSTRAINT "_ContactToEngagement_B_fkey" FOREIGN KEY ("B") REFERENCES "Engagement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Migrate existing single-contact links into the new many-to-many join table
INSERT INTO "_ContactToEngagement" ("A", "B")
SELECT "contactId", "id" FROM "Engagement" WHERE "contactId" IS NOT NULL;

-- DropForeignKey
ALTER TABLE "Engagement" DROP CONSTRAINT "Engagement_contactId_fkey";

-- DropIndex
DROP INDEX "Engagement_contactId_idx";

-- AlterTable
ALTER TABLE "Engagement" DROP COLUMN "contactId";
