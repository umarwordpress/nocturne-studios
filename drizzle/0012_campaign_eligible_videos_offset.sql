ALTER TABLE "campaigns" ADD COLUMN "eligible_offset" bigint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "campaigns" ADD COLUMN "videos_offset" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_eligible_offset_nonneg" CHECK ("campaigns"."eligible_offset" >= 0);--> statement-breakpoint
ALTER TABLE "campaigns" ADD CONSTRAINT "campaigns_videos_offset_nonneg" CHECK ("campaigns"."videos_offset" >= 0);--> statement-breakpoint
-- Views recorded before this counted as both reported and eligible.
UPDATE "campaigns" SET "eligible_offset" = "views_offset";