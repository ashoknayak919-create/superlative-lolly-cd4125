import { db } from "../../db/index.js";
import { followups } from "../../db/schema.js";
import { eq, and } from "drizzle-orm";

const DAY = 24 * 60 * 60 * 1000;

function due(ms: number) {
  return new Date(Date.now() + ms);
}

// Schedules the initial nurture sequence right after a lead enters the funnel.
export async function scheduleNewLeadFollowups(leadId: number) {
  await db.insert(followups).values([
    {
      leadId,
      type: "NO_CONTACT_ALERT",
      label: "No contact within 24 hours",
      scheduledFor: due(DAY),
    },
    {
      leadId,
      type: "COLD_LEAD_REENGAGE",
      label: "Cold lead re-engagement (14 days)",
      scheduledFor: due(14 * DAY),
    },
  ]);
}

// Schedules the drip sequence that follows a showroom visit / test drive.
export async function schedulePostVisitFollowups(leadId: number) {
  await db.insert(followups).values([
    { leadId, type: "POST_VISIT_48H", label: "Post-visit check-in (48 hrs)", scheduledFor: due(2 * DAY) },
    { leadId, type: "POST_VISIT_5D", label: "Post-visit check-in (5 days)", scheduledFor: due(5 * DAY) },
    { leadId, type: "POST_VISIT_10D", label: "Post-visit check-in (10 days)", scheduledFor: due(10 * DAY) },
  ]);
}

// Schedules review request + service reminder once a vehicle is delivered.
export async function schedulePostDeliveryFollowups(leadId: number) {
  await db.insert(followups).values([
    { leadId, type: "REVIEW_REQUEST", label: "Review request (7 days)", scheduledFor: due(7 * DAY) },
    { leadId, type: "SERVICE_REMINDER", label: "First service reminder (30 days)", scheduledFor: due(30 * DAY) },
  ]);
}

// Cancels any still-pending re-engagement tasks once a lead is booked, delivered, or lost.
export async function cancelPendingFollowupsForLead(leadId: number) {
  await db
    .update(followups)
    .set({ status: "CANCELLED" })
    .where(and(eq(followups.leadId, leadId), eq(followups.status, "PENDING")));
}
