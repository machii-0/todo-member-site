CREATE TYPE "public"."todo_priority" AS ENUM('high', 'medium', 'low');--> statement-breakpoint
ALTER TABLE "todos" ADD COLUMN "due_date" date;--> statement-breakpoint
ALTER TABLE "todos" ADD COLUMN "priority" "todo_priority" DEFAULT 'medium' NOT NULL;