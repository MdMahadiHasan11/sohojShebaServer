/*
  Warnings:

  - You are about to drop the column `deleted_at` on the `admins` table. All the data in the column will be lost.
  - You are about to drop the column `is_deleted` on the `admins` table. All the data in the column will be lost.
  - You are about to drop the column `deleted_at` on the `appointments` table. All the data in the column will be lost.
  - You are about to drop the column `deleted_at` on the `doctor_schedules` table. All the data in the column will be lost.
  - You are about to drop the column `deleted_at` on the `doctor_specialties` table. All the data in the column will be lost.
  - You are about to drop the column `deleted_at` on the `doctors` table. All the data in the column will be lost.
  - You are about to drop the column `is_deleted` on the `doctors` table. All the data in the column will be lost.
  - You are about to drop the column `deleted_at` on the `medical_reports` table. All the data in the column will be lost.
  - You are about to drop the column `deleted_at` on the `notifications` table. All the data in the column will be lost.
  - You are about to drop the column `deleted_at` on the `patient_health_datas` table. All the data in the column will be lost.
  - You are about to drop the column `deleted_at` on the `patients` table. All the data in the column will be lost.
  - You are about to drop the column `is_deleted` on the `patients` table. All the data in the column will be lost.
  - You are about to drop the column `deleted_at` on the `payments` table. All the data in the column will be lost.
  - You are about to drop the column `deleted_at` on the `prescriptions` table. All the data in the column will be lost.
  - You are about to drop the column `deleted_at` on the `reviews` table. All the data in the column will be lost.
  - You are about to drop the column `deleted_at` on the `schedules` table. All the data in the column will be lost.
  - You are about to drop the column `deleted_at` on the `specialties` table. All the data in the column will be lost.
  - You are about to drop the column `deletedAt` on the `users` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "admins_deleted_at_idx";

-- DropIndex
DROP INDEX "admins_is_deleted_idx";

-- DropIndex
DROP INDEX "appointments_deleted_at_idx";

-- DropIndex
DROP INDEX "doctor_schedules_deleted_at_idx";

-- DropIndex
DROP INDEX "doctor_specialties_deleted_at_idx";

-- DropIndex
DROP INDEX "doctors_deleted_at_idx";

-- DropIndex
DROP INDEX "doctors_is_deleted_idx";

-- DropIndex
DROP INDEX "medical_reports_deleted_at_idx";

-- DropIndex
DROP INDEX "notifications_deleted_at_idx";

-- DropIndex
DROP INDEX "notifications_user_id_is_read_deleted_at_idx";

-- DropIndex
DROP INDEX "patient_health_datas_deleted_at_idx";

-- DropIndex
DROP INDEX "patients_deleted_at_idx";

-- DropIndex
DROP INDEX "patients_is_deleted_idx";

-- DropIndex
DROP INDEX "payments_deleted_at_idx";

-- DropIndex
DROP INDEX "prescriptions_deleted_at_idx";

-- DropIndex
DROP INDEX "reviews_deleted_at_idx";

-- DropIndex
DROP INDEX "schedules_deleted_at_idx";

-- DropIndex
DROP INDEX "specialties_deleted_at_idx";

-- DropIndex
DROP INDEX "users_deletedAt_idx";

-- AlterTable
ALTER TABLE "admins" DROP COLUMN "deleted_at",
DROP COLUMN "is_deleted",
ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "appointments" DROP COLUMN "deleted_at",
ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "doctor_schedules" DROP COLUMN "deleted_at",
ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "doctor_specialties" DROP COLUMN "deleted_at",
ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "doctors" DROP COLUMN "deleted_at",
DROP COLUMN "is_deleted",
ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "medical_reports" DROP COLUMN "deleted_at",
ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "notifications" DROP COLUMN "deleted_at",
ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "patient_health_datas" DROP COLUMN "deleted_at",
ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "patients" DROP COLUMN "deleted_at",
DROP COLUMN "is_deleted",
ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "payments" DROP COLUMN "deleted_at",
ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "prescriptions" DROP COLUMN "deleted_at",
ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "reviews" DROP COLUMN "deleted_at",
ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "schedules" DROP COLUMN "deleted_at",
ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "specialties" DROP COLUMN "deleted_at",
ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "users" DROP COLUMN "deletedAt",
ADD COLUMN     "isDeleted" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "doctors_isDeleted_idx" ON "doctors"("isDeleted");
