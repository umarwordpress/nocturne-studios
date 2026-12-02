CREATE TABLE "view_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"submission_id" uuid NOT NULL,
	"views" bigint NOT NULL,
	"proof" "bytea" NOT NULL,
	"proof_type" text NOT NULL,
	"status" text DEFAULT 'Pending' NOT NULL,
	"reason" text,
	"reviewed_by" text,
	"reviewed_at" timestamp with time zone,
	"submitted_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "view_reports_views_nonneg" CHECK ("view_reports"."views" >= 0)
);
--> statement-breakpoint
ALTER TABLE "view_reports" ADD CONSTRAINT "view_reports_submission_id_video_submissions_id_fk" FOREIGN KEY ("submission_id") REFERENCES "public"."video_submissions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "view_reports" ADD CONSTRAINT "view_reports_reviewed_by_user_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "view_reports_submission_id_index" ON "view_reports" USING btree ("submission_id");--> statement-breakpoint
CREATE INDEX "view_reports_status_index" ON "view_reports" USING btree ("status");