import { createFileRoute } from '@tanstack/react-router'
import { db } from '../../../db/index.js'
import { bookings, leads, journeyEvents } from '../../../db/schema.js'
import { desc, eq } from 'drizzle-orm'
import { cancelPendingFollowupsForLead } from '../../lib/followupRules.js'

export const Route = createFileRoute('/api/bookings/')({
  server: {
    handlers: {
      GET: async () => {
        const rows = await db.select().from(bookings).orderBy(desc(bookings.createdAt)).limit(500)
        return Response.json(rows)
      },

      POST: async ({ request }) => {
        const body = await request.json()
        if (!body.leadId || !body.vehicle) {
          return Response.json({ error: 'leadId and vehicle are required' }, { status: 400 })
        }

        const [lead] = await db.select().from(leads).where(eq(leads.id, body.leadId))
        if (!lead) return Response.json({ error: 'Lead not found' }, { status: 404 })

        const [booking] = await db
          .insert(bookings)
          .values({
            leadId: body.leadId,
            vehicle: body.vehicle,
            variant: body.variant,
            color: body.color,
            amount: body.amount,
            advanceAmount: body.advanceAmount,
            financeStatus: body.financeStatus || 'NOT_APPLIED',
            expectedDeliveryDate: body.expectedDeliveryDate ? new Date(body.expectedDeliveryDate) : null,
          })
          .returning()

        await db.update(leads).set({ stage: 'BOOKING', updatedAt: new Date() }).where(eq(leads.id, body.leadId))
        await db.insert(journeyEvents).values({ leadId: body.leadId, stage: 'BOOKING', note: `Booked ${body.vehicle}` })
        await cancelPendingFollowupsForLead(body.leadId)

        return Response.json(booking, { status: 201 })
      },
    },
  },
})
