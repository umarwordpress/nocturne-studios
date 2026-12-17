ALTER TABLE "campaign_joins" ADD COLUMN "country" text;--> statement-breakpoint
-- Joins made before this column existed take the creator's current country.
UPDATE "campaign_joins" j SET "country" = COALESCE(p."country", 'Pakistan') FROM "creator_profiles" p WHERE p."user_id" = j."creator_id";
