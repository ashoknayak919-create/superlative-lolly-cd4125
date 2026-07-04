import type { Config } from '@netlify/functions'
import { db } from '../../db/index.js'
import { followups, leads } from '../../db/schema.js'
import { and, eq, lte } from 'drizzle-orm'
import { sendWhatsAppTemplate, WA_TEMPLATES } from '../../src/lib/whatsapp.js'

// Runs every 15 minutes and sends any due follow-up (nurture, re-engagement,
// review request, service reminder) via WhatsApp, then marks it DONE/FAILED.
export default async () => {
  const due = await db
    .select({
      id: followups.id,
      type: followups.type,
      leadId: followups.leadId,
      leadName: leads.name,
      leadMobile: leads.mobile,
      leadVehicle: leads.vehicleInterest,
    })
    .from(followups)
    .innerJoin(leads, eq(followups.leadId, leads.id))
    .where(and(eq(followups.status, 'PENDING'), lte(followups.scheduledFor, new Date())))
    .limit(50)

  let sent = 0
  for (const task of due) {
    try {
      const vehicle = task.leadVehicle || 'your vehicle'
      let template
      switch (task.type) {
        case 'POST_VISIT_48H':
        case 'POST_VISIT_5D':
        case 'POST_VISIT_10D':
          template = WA_TEMPLATES.postVisit(task.leadName, vehicle)
          break
        case 'COLD_LEAD_REENGAGE':
          template = WA_TEMPLATES.reEngage(task.leadName, vehicle)
          break
        case 'REVIEW_REQUEST':
          template = WA_TEMPLATES.reviewRequest(task.leadName)
          break
        case 'SERVICE_REMINDER':
          template = WA_TEMPLATES.serviceReminder(task.leadName, vehicle)
          break
        default:
          template = null
      }

      if (template) {
        await sendWhatsAppTemplate({ mobile: task.leadMobile, ...template })
      }

      await db.update(followups).set({ status: 'DONE', processedAt: new Date() }).where(eq(followups.id, task.id))
      sent++
    } catch (err: any) {
      await db
        .update(followups)
        .set({ status: 'FAILED', error: String(err?.message || err), processedAt: new Date() })
        .where(eq(followups.id, task.id))
    }
  }

  console.log(`process-followups: processed ${sent}/${due.length}`)
}

export const config: Config = {
  schedule: '*/15 * * * *',
}
