CREATE TYPE "public"."read_status" AS ENUM('want_to_read', 'reading', 'read');--> statement-breakpoint
CREATE TYPE "public"."work_type" AS ENUM('paper', 'article');--> statement-breakpoint
CREATE TABLE "reads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"work_id" uuid NOT NULL,
	"status" "read_status" DEFAULT 'want_to_read' NOT NULL,
	"rating" smallint,
	"review" text,
	"started_at" timestamp with time zone,
	"finished_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reads_user_work_unique" UNIQUE("user_id","work_id"),
	CONSTRAINT "reads_rating_range" CHECK ("reads"."rating" IS NULL OR "reads"."rating" BETWEEN 1 AND 5),
	CONSTRAINT "reads_dates_order" CHECK ("reads"."started_at" IS NULL OR "reads"."finished_at" IS NULL OR "reads"."finished_at" >= "reads"."started_at")
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"token_hash" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"user_agent" text,
	"ip" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sessions_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"username" text NOT NULL,
	"display_name" text,
	"bio" text,
	"password_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email"),
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "works" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" "work_type" NOT NULL,
	"title" text NOT NULL,
	"authors" text[] DEFAULT '{}'::text[] NOT NULL,
	"abstract" text,
	"url" text,
	"doi" text,
	"arxiv_id" text,
	"source" text,
	"published_at" date,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "works_url_unique" UNIQUE("url"),
	CONSTRAINT "works_doi_unique" UNIQUE("doi"),
	CONSTRAINT "works_arxiv_id_unique" UNIQUE("arxiv_id"),
	CONSTRAINT "works_has_identifier" CHECK ("works"."doi" IS NOT NULL OR "works"."arxiv_id" IS NOT NULL OR "works"."url" IS NOT NULL)
);
--> statement-breakpoint
ALTER TABLE "reads" ADD CONSTRAINT "reads_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reads" ADD CONSTRAINT "reads_work_id_works_id_fk" FOREIGN KEY ("work_id") REFERENCES "public"."works"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "reads_user_status_idx" ON "reads" USING btree ("user_id","status");--> statement-breakpoint
CREATE INDEX "reads_work_idx" ON "reads" USING btree ("work_id");--> statement-breakpoint
CREATE INDEX "sessions_user_id_idx" ON "sessions" USING btree ("user_id");