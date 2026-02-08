ALTER TABLE "user_settings" ADD COLUMN "stripe_account_id" text;--> statement-breakpoint
ALTER TABLE "user_settings" ADD COLUMN "stripe_onboarding_complete" integer DEFAULT 0 NOT NULL;