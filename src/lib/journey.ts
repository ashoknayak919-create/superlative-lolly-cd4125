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

export type LeadStage = (typeof LEAD_STAGES)[number];

export const STAGE_LABELS: Record<LeadStage, string> = {
  NEW: "New Lead",
  CONTACTED: "Contacted",
  VISIT_BOOKED: "Visit Booked",
  SHOWROOM_VISIT: "Showroom Visit",
  TEST_DRIVE: "Test Drive",
  NEGOTIATION: "Negotiation",
  BOOKING: "Booked",
  DELIVERED: "Delivered",
  LOST: "Lost",
};

export function isValidStage(stage: string): stage is LeadStage {
  return (LEAD_STAGES as readonly string[]).includes(stage);
}
