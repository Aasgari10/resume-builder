-- The status rename (REVIEWING -> CONFIRMED) left the old name inside each order's message history.
UPDATE "SiteOrder" SET "messages" = replace("messages"::text, '"status": "REVIEWING"', '"status": "CONFIRMED"')::jsonb WHERE "messages"::text LIKE '%REVIEWING%';
UPDATE "SiteOrder" SET "messages" = replace("messages"::text, '"status":"REVIEWING"', '"status":"CONFIRMED"')::jsonb WHERE "messages"::text LIKE '%REVIEWING%';
