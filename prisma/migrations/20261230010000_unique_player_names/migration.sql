-- The name in lowercase, unique, so "Tuffy" and "tuffy" can't both be taken.
-- Null means the player has to choose a name before playing.
ALTER TABLE "User" ADD COLUMN "nameKey" TEXT;

-- Existing names that follow the rules in src/lib/names.ts are kept. When
-- several accounts share one, the oldest keeps it. "name" itself isn't changed.
WITH "keys" AS (
  SELECT "id", "createdAt",
    LOWER(REGEXP_REPLACE(REGEXP_REPLACE("name", '^\s+|\s+$', '', 'g'), '\s+', ' ', 'g')) AS "key"
  FROM "User"
),
"ranked" AS (
  SELECT "id", "key", ROW_NUMBER() OVER (PARTITION BY "key" ORDER BY "createdAt", "id") AS "place"
  FROM "keys"
  WHERE LENGTH("key") BETWEEN 2 AND 20
    AND "key" !~ '^\S+@\S+\.\S+$'
    AND "key" NOT IN ('anonymous', 'ghost')
)
UPDATE "User" SET "nameKey" = "ranked"."key"
FROM "ranked"
WHERE "User"."id" = "ranked"."id" AND "ranked"."place" = 1;

CREATE UNIQUE INDEX "User_nameKey_key" ON "User"("nameKey");
