CREATE TABLE "bookings" (
	"id" serial PRIMARY KEY,
	"lead_id" integer NOT NULL,
	"vehicle" text NOT NULL,
	"variant" text,
	"color" text,
	"amount" integer,
	"advance_amount" integer,
	"finance_status" text DEFAULT 'NOT_APPLIED',
	"booking_date" timestamp DEFAULT now() NOT NULL,
	"expected_delivery_date" timestamp,
	"status" text DEFAULT 'ACTIVE' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "deliveries" (
	"id" serial PRIMARY KEY,
	"booking_id" integer NOT NULL,
	"lead_id" integer NOT NULL,
	"delivery_date" timestamp,
	"reg_number" text,
	"invoice_number" text,
	"delivered_by" text,
	"customer_rating" integer,
	"feedback" text,
	"status" text DEFAULT 'PENDING' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "followups" (
	"id" serial PRIMARY KEY,
	"lead_id" integer NOT NULL,
	"type" text NOT NULL,
	"label" text NOT NULL,
	"channel" text DEFAULT 'whatsapp',
	"scheduled_for" timestamp NOT NULL,
	"status" text DEFAULT 'PENDING' NOT NULL,
	"error" text,
	"processed_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "journey_events" (
	"id" serial PRIMARY KEY,
	"lead_id" integer NOT NULL,
	"stage" text NOT NULL,
	"note" text,
	"actor" text DEFAULT 'system',
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "leads" (
	"id" serial PRIMARY KEY,
	"name" text NOT NULL,
	"mobile" text NOT NULL,
	"email" text,
	"city" text,
	"vehicle_category" text DEFAULT 'PASSENGER' NOT NULL,
	"vehicle_interest" text,
	"brand" text,
	"branch" text,
	"ad_source" text DEFAULT 'Meta Ads',
	"meta_lead_id" text,
	"meta_ad_id" text,
	"meta_campaign_name" text,
	"finance_needed" text DEFAULT 'Maybe',
	"stage" text DEFAULT 'NEW' NOT NULL,
	"status" text DEFAULT 'ACTIVE' NOT NULL,
	"lost_reason" text,
	"assigned_to" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "webhook_logs" (
	"id" serial PRIMARY KEY,
	"source" text NOT NULL,
	"payload" jsonb NOT NULL,
	"processed" text DEFAULT 'PENDING',
	"error" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_lead_id_leads_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "leads"("id");--> statement-breakpoint
ALTER TABLE "deliveries" ADD CONSTRAINT "deliveries_booking_id_bookings_id_fkey" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id");--> statement-breakpoint
ALTER TABLE "deliveries" ADD CONSTRAINT "deliveries_lead_id_leads_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "leads"("id");--> statement-breakpoint
ALTER TABLE "followups" ADD CONSTRAINT "followups_lead_id_leads_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "leads"("id");--> statement-breakpoint
ALTER TABLE "journey_events" ADD CONSTRAINT "journey_events_lead_id_leads_id_fkey" FOREIGN KEY ("lead_id") REFERENCES "leads"("id");