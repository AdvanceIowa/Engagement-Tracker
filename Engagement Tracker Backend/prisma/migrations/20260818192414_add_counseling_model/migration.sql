-- CreateTable
CREATE TABLE "Counseling" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Counseling_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_CounselingToEngagement" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_CounselingToEngagement_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "Counseling_name_key" ON "Counseling"("name");

-- CreateIndex
CREATE INDEX "_CounselingToEngagement_B_index" ON "_CounselingToEngagement"("B");

-- AddForeignKey
ALTER TABLE "_CounselingToEngagement" ADD CONSTRAINT "_CounselingToEngagement_A_fkey" FOREIGN KEY ("A") REFERENCES "Counseling"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_CounselingToEngagement" ADD CONSTRAINT "_CounselingToEngagement_B_fkey" FOREIGN KEY ("B") REFERENCES "Engagement"("id") ON DELETE CASCADE ON UPDATE CASCADE;
