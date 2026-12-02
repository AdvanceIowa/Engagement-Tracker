/*
  Warnings:

  - You are about to drop the column `code` on the `InvitationToken` table. All the data in the column will be lost.
  - Added the required column `token` to the `InvitationToken` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "InvitationToken" DROP COLUMN "code",
ADD COLUMN     "token" TEXT NOT NULL;
