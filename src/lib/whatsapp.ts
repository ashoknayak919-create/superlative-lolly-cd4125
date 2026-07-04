// Sends template messages through the WhatsApp Cloud API (Meta Business).
// In demo mode (no WHATSAPP_TOKEN configured) it logs instead of calling the API.

type SendArgs = {
  mobile: string;
  templateName: string;
  variables?: string[];
};

export async function sendWhatsAppTemplate({ mobile, templateName, variables = [] }: SendArgs) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (!token || !phoneNumberId || !mobile) {
    console.log(`[WhatsApp demo] would send "${templateName}" to ${mobile}`, variables);
    return { demo: true };
  }

  const to = mobile.replace(/\D/g, "");
  const res = await fetch(`https://graph.facebook.com/v19.0/${phoneNumberId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "template",
      template: {
        name: templateName,
        language: { code: "en" },
        components: variables.length
          ? [{ type: "body", parameters: variables.map((text) => ({ type: "text", text })) }]
          : [],
      },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`WhatsApp send failed (${res.status}): ${body}`);
  }
  return res.json();
}

export const WA_TEMPLATES = {
  newLead: (name: string, vehicle: string) => ({ templateName: "autotrack_new_lead", variables: [name, vehicle] }),
  visitConfirm: (name: string, showroom: string, date: string) => ({
    templateName: "autotrack_visit_confirm",
    variables: [name, showroom, date],
  }),
  postVisit: (name: string, vehicle: string) => ({ templateName: "autotrack_post_visit", variables: [name, vehicle] }),
  bookingConfirm: (name: string, vehicle: string, amount: string) => ({
    templateName: "autotrack_booking_confirm",
    variables: [name, vehicle, amount],
  }),
  deliveryCongrats: (name: string, vehicle: string) => ({
    templateName: "autotrack_delivery_congrats",
    variables: [name, vehicle],
  }),
  reEngage: (name: string, vehicle: string) => ({ templateName: "autotrack_re_engage", variables: [name, vehicle] }),
  reviewRequest: (name: string) => ({ templateName: "autotrack_review_request", variables: [name] }),
  serviceReminder: (name: string, vehicle: string) => ({
    templateName: "autotrack_service_reminder",
    variables: [name, vehicle],
  }),
};
