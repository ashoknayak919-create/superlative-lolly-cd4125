import { pgTable, serial, text, integer, timestamp, jsonb } from "drizzle-orm/pg-core";

// Stages a lead moves through, from first contact to post-delivery.
export const LEAD_STAGES = [
  "NEW",
  "CONTACTED",
  "VISIT_BOOKED",
  "SHOWROOM_VISIT",
  "TEST_DRIVE",
  "NEGOTIATION",
  "BOOKING",
  "DELIVERED",
  "LOST",
] as const;

export const leads = pgTable("leads", {
  id: serial().primaryKey(),
  name: text().notNull(),
  mobile: text().notNull(),
  email: text(),
  city: text(),
  vehicleCategory: text("vehicle_category").notNull().default("PASSENGER"), // PASSENGER | COMMERCIAL
  vehicleInterest: text("vehicle_interest"),
  brand: text(),
  branch: text(),
  adSource: text("ad_source").default("Meta Ads"), // Meta Ads | Walk-in | Referral | Website
  metaLeadId: text("meta_lead_id"),
  metaAdId: text("meta_ad_id"),
  metaCampaignName: text("meta_campaign_name"),
  financeNeeded: text("finance_needed").default("Maybe"),
  stage: text().notNull().default("NEW"),
  status: text().notNull().default("ACTIVE"), // ACTIVE | LOST
  lostReason: text("lost_reason"),
  assignedTo: text("assigned_to"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Full audit trail of every stage transition — powers the journey tracker timeline.
export const journeyEvents = pgTable("journey_events", {
  id: serial().primaryKey(),
  leadId: integer("lead_id").notNull().references(() => leads.id),
  stage: text().notNull(),
  note: text(),
  actor: text().default("system"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const bookings = pgTable("bookings", {
  id: serial().primaryKey(),
  leadId: integer("lead_id").notNull().references(() => leads.id),
  vehicle: text().notNull(),
  variant: text(),
  color: text(),
  amount: integer(),
  advanceAmount: integer("advance_amount"),
  financeStatus: text("finance_status").default("NOT_APPLIED"), // NOT_APPLIED | APPLIED | APPROVED | REJECTED
  bookingDate: timestamp("booking_date").defaultNow().notNull(),
  expectedDeliveryDate: timestamp("expected_delivery_date"),
  status: text().notNull().default("ACTIVE"), // ACTIVE | CANCELLED | DELIVERED
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const deliveries = pgTable("deliveries", {
  id: serial().primaryKey(),
  bookingId: integer("booking_id").notNull().references(() => bookings.id),
  leadId: integer("lead_id").notNull().references(() => leads.id),
  deliveryDate: timestamp("delivery_date"),
  regNumber: text("reg_number"),
  invoiceNumber: text("invoice_number"),
  deliveredBy: text("delivered_by"),
  customerRating: integer("customer_rating"),
  feedback: text(),
  status: text().notNull().default("PENDING"), // PENDING | SCHEDULED | DELIVERED
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Scheduled WhatsApp/notification tasks the cron function picks up and sends.
export const followups = pgTable("followups", {
  id: serial().primaryKey(),
  leadId: integer("lead_id").notNull().references(() => leads.id),
  type: text().notNull(), // NO_CONTACT_ALERT | POST_VISIT_48H | COLD_LEAD_REENGAGE | REVIEW_REQUEST | SERVICE_REMINDER
  label: text().notNull(),
  channel: text().default("whatsapp"),
  scheduledFor: timestamp("scheduled_for").notNull(),
  status: text().notNull().default("PENDING"), // PENDING | DONE | FAILED | CANCELLED
  error: text(),
  processedAt: timestamp("processed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Raw inbound payloads from Meta / Facebook Lead Ads for debugging and reprocessing.
export const webhookLogs = pgTable("webhook_logs", {
  id: serial().primaryKey(),
  source: text().notNull(), // meta_lead_ad | meta_messenger
  payload: jsonb().notNull(),
  processed: text().default("PENDING"), // PENDING | PROCESSED | ERROR
  error: text(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
