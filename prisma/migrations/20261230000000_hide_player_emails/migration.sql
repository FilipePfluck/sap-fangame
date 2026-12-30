-- End Turn saved a player's email as their name when the account had none, and
-- opponents were shown it. Replace every saved copy with 'Anonymous'. Logins
-- read "User"."email", which this leaves alone.
UPDATE "SubmittedTeam" SET "playerName" = 'Anonymous'
WHERE "playerName" IN (SELECT "email" FROM "User");

UPDATE "Battle" SET "opponentName" = 'Anonymous'
WHERE "opponentName" IN (SELECT "email" FROM "User");
