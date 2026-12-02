-- Packages by scope with fast delivery as an extra; a preview step the customer approves, or the deposit is refunded.
ALTER TYPE "SiteOrderStatus" ADD VALUE 'PREVIEW' BEFORE 'DELIVERED';
ALTER TYPE "SiteOrderStatus" ADD VALUE 'REFUNDED';

CREATE TYPE "SiteOrderDecision" AS ENUM ('APPROVED', 'REJECTED');

ALTER TABLE "SiteOrder" ADD COLUMN "rush" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "previewUrl" TEXT,
ADD COLUMN "decision" "SiteOrderDecision";
