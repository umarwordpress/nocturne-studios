-- Joins made before approval existed were already in: keep them approved.
ALTER TABLE "campaign_joins" ADD COLUMN "status" text DEFAULT 'Approved' NOT NULL;--> statement-breakpoint
ALTER TABLE "campaign_joins" ALTER COLUMN "status" SET DEFAULT 'Pending';--> statement-breakpoint
ALTER TABLE "campaign_joins" ADD COLUMN "decided_at" timestamp with time zone;
