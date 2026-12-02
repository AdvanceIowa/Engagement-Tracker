/*
  Warnings:

  - The values [LOGIN_FAILED] on the enum `AuditActions` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "AuditActions_new" AS ENUM ('USER_CREATED', 'USER_ROLE_CHANGED', 'USER_DELETED', 'USER_LOGGED_IN', 'USER_LOGGED_OUT', 'ORGANIZATION_CREATED', 'ORGANIZATION_UPDATED', 'ORGANIZATION_DELETED', 'ENGAGEMENT_CREATED', 'ENGAGEMENT_UPDATED', 'ENGAGEMENT_DELETED', 'ENGAGEMENT_STATUS_CHANGED', 'PASSWORD_RESET_REQUESTED', 'PASSWORD_RESET_COMPLETED', 'UNAUTHORIZED_ADMIN_ACCESS');
ALTER TABLE "AuditLog" ALTER COLUMN "action" TYPE "AuditActions_new" USING ("action"::text::"AuditActions_new");
ALTER TYPE "AuditActions" RENAME TO "AuditActions_old";
ALTER TYPE "AuditActions_new" RENAME TO "AuditActions";
DROP TYPE "public"."AuditActions_old";
COMMIT;
