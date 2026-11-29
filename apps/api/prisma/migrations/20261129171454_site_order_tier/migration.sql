-- CreateEnum
CREATE TYPE "SiteOrderTier" AS ENUM ('STAIRS', 'LIFT', 'BELL');

-- AlterTable
ALTER TABLE "SiteOrder" ADD COLUMN     "tier" "SiteOrderTier";
