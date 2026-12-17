CREATE TABLE "payout_accounts" (
	"creator_id" text PRIMARY KEY NOT NULL,
	"method" text NOT NULL,
	"account_title" text NOT NULL,
	"account_number" text NOT NULL,
	"bank_name" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "withdrawal_requests" ADD COLUMN "payout" jsonb;--> statement-breakpoint
ALTER TABLE "withdrawal_requests" ADD COLUMN "admin_note" text;--> statement-breakpoint
ALTER TABLE "withdrawal_requests" ADD COLUMN "processed_by" text;--> statement-breakpoint
ALTER TABLE "withdrawal_requests" ADD COLUMN "processed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "payout_accounts" ADD CONSTRAINT "payout_accounts_creator_id_user_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "withdrawal_requests" ADD CONSTRAINT "withdrawal_requests_processed_by_user_id_fk" FOREIGN KEY ("processed_by") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;