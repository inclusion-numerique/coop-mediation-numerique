DELETE FROM "coop"."sessions";

UPDATE "coop"."accounts"
SET "refresh_token" = NULL,
    "access_token" = NULL,
    "id_token" = NULL,
    "expires_at" = NULL,
    "session_state" = NULL
WHERE "refresh_token" IS NOT NULL
   OR "access_token" IS NOT NULL
   OR "id_token" IS NOT NULL
   OR "expires_at" IS NOT NULL
   OR "session_state" IS NOT NULL;
