CREATE TABLE "attempts" (
	"learner_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"activity" text NOT NULL,
	"age" integer NOT NULL,
	"first_try" integer NOT NULL,
	"total" integer NOT NULL,
	"variant" integer DEFAULT 0 NOT NULL,
	"missed" integer[] DEFAULT '{}' NOT NULL,
	"finished_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "attempts_learner_id_id_pk" PRIMARY KEY("learner_id","id")
);
--> statement-breakpoint
CREATE TABLE "learners" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text DEFAULT 'An' NOT NULL,
	"avatar" text DEFAULT 'boy' NOT NULL,
	"age" integer DEFAULT 0 NOT NULL,
	"sound" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "attempts" ADD CONSTRAINT "attempts_learner_id_learners_id_fk" FOREIGN KEY ("learner_id") REFERENCES "public"."learners"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "attempts_history_idx" ON "attempts" USING btree ("learner_id","finished_at");