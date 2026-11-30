-- Orders now start as a first confirmation (NEW) and become CONFIRMED once the deposit is received
-- (paid by card transfer after the team's call). The old REVIEWING step is renamed, so existing
-- orders keep their place in the order of steps.
ALTER TYPE "SiteOrderStatus" RENAME VALUE 'REVIEWING' TO 'CONFIRMED';
