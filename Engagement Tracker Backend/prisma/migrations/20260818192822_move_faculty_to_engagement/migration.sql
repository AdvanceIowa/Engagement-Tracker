/*
  Warnings:

  - You are about to drop the `_FacultyToSpeakingDetails` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "_FacultyToSpeakingDetails" DROP CONSTRAINT "_FacultyToSpeakingDetails_A_fkey";

-- DropForeignKey
ALTER TABLE "_FacultyToSpeakingDetails" DROP CONSTRAINT "_FacultyToSpeakingDetails_B_fkey";

-- DropTable
DROP TABLE "_FacultyToSpeakingDetails";

-- CreateTable
CREATE TABLE "_EngagementToFaculty" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_EngagementToFaculty_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_EngagementToFaculty_B_index" ON "_EngagementToFaculty"("B");

-- AddForeignKey
ALTER TABLE "_EngagementToFaculty" ADD CONSTRAINT "_EngagementToFaculty_A_fkey" FOREIGN KEY ("A") REFERENCES "Engagement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_EngagementToFaculty" ADD CONSTRAINT "_EngagementToFaculty_B_fkey" FOREIGN KEY ("B") REFERENCES "Faculty"("id") ON DELETE CASCADE ON UPDATE CASCADE;
