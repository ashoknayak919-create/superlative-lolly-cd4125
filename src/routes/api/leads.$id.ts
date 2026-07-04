import { createFileRoute } from '@tanstack/react-router'
import { db } from '../../../db/index.js'
import { leads, journeyEvents, bookings, deliveries, followups } from '../../../db/schema.js'
import { eq, desc } from 'drizzle-orm'
import { isValidStage } from '../../lib/journey.js'
import {
  schedulePostVisitFollowups,
  schedulePostDeliveryFollowups,
  cancelPendingFollowupsForLead,
} from '../../lib/followupRules.js'

export const Route = createFileRoute('/api/leads/$id')({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const id = Number(params.id)
        const [lead] = await db.select().from(leads).where(eq(leads.id, id))
        if (!lead) return Response.json({ error: 'Lead not found' }, { status: 404 })

        const [events, leadBookings, leadDeliveries, leadFollowups] = await Promise.all([
          db.select().from(journeyEvents).where(eq(journeyEvents.leadId, id)).orderBy(desc(journeyEvents.createdAt)),
          db.select().from(bookings).where(eq(bookings.leadId, id)),
          db.select().from(deliveries).where(eq(deliveries.leadId, id)),
          db.select().from(followups).where(eq(followups.leadId, id)).orderBy(desc(followups.scheduledFor)),
        ])

        return Response.json({ lead, events, bookings: leadBookings, deliveries: leadDeliveries, followups: leadFollowups })
      },

      PATCH: async ({ request, params }) => {
        const id = Number(params.id)
        const body = await request.json()

        const [existing] = await db.select().from(leads).where(eq(leads.id, id))
        if (!existing) return Response.json({ error: 'Lead not found' }, { status: 404 })

        const update: Record<string, unknown> = { updatedAt: new Date() }

        if (body.stage) {
          if (!isValidStage(body.stage)) {
            return Response.json({ error: `Invalid stage: ${body.stage}` }, { status: 400 })
          }
          update.stage = body.stage
          if (body.stage === 'LOST') {
            update.status = 'LOST'
            update.lostReason = body.lostReason || 'Not specified'
          }
        }
        if (body.assignedTo !== undefined) update.assignedTo = body.assignedTo
        if (body.financeNeeded !== undefined) update.financeNeeded = body.financeNeeded

        const [lead] = await db.update(leads).set(update).where(eq(leads.id, id)).returning()

        if (body.stage && body.stage !== existing.stage) {
          await db.insert(journeyEvents).values({ leadId: id, stage: body.stage, note: body.note || null })

          if (body.stage === 'SHOWROOM_VISIT' || body.stage === 'TEST_DRIVE') {
            await schedulePostVisitFollowups(id)
          }
          if (body.stage === 'DELIVERED') {
            await schedulePostDeliveryFollowups(id)
          }
          if (['BOOKING', 'DELIVERED', 'LOST'].includes(body.stage)) {
            await cancelPendingFollowupsForLead(id)
          }
        }

        return Response.json(lead)
      },
    },
  },
})
