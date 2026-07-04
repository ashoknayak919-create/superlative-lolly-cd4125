import { createFileRoute } from '@tanstack/react-router'
import { db } from '../../../db/index.js'
import { deliveries, bookings, leads, journeyEvents } from '../../../db/schema.js'
import { desc, eq } from 'drizzle-orm'
import { schedulePostDeliveryFollowups } from '../../lib/followupRules.js'

export const Route = createFileRoute('/api/deliveries/')({
  server: {
    handlers: {
      GET: async () => {
        const rows = await db.select().from(deliveries).orderBy(desc(deliveries.createdAt)).limit(500)
        return Response.json(rows)
      },

      POST: async ({ request }) => {
        const body = await request.json()
        if (!body.bookingId) return Response.json({ error: 'bookingId is required' }, { status: 400 })

        const [booking] = await db.select().from(bookings).where(eq(bookings.id, body.bookingId))
        if (!booking) return Response.json({ error: 'Booking not found' }, { status: 404 })

        const [delivery] = await db
          .insert(deliveries)
          .values({
            bookingId: booking.id,
            leadId: booking.leadId,
            deliveryDate: body.deliveryDate ? new Date(body.deliveryDate) : new Date(),
            regNumber: body.regNumber,
            invoiceNumber: body.invoiceNumber,
            deliveredBy: body.deliveredBy,
            status: 'DELIVERED',
          })
          .returning()

        await db.update(bookings).set({ status: 'DELIVERED', updatedAt: new Date() }).where(eq(bookings.id, booking.id))
        await db.update(leads).set({ stage: 'DELIVERED', updatedAt: new Date() }).where(eq(leads.id, booking.leadId))
        await db.insert(journeyEvents).values({ leadId: booking.leadId, stage: 'DELIVERED', note: `Delivered ${booking.vehicle}` })
        await schedulePostDeliveryFollowups(booking.leadId)

        return Response.json(delivery, { status: 201 })
      },
    },
  },
})
