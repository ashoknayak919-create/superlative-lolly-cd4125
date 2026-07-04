import { createFileRoute } from '@tanstack/react-router'
import { db } from '../../../db/index.js'
import { bookings } from '../../../db/schema.js'
import { eq } from 'drizzle-orm'

export const Route = createFileRoute('/api/bookings/$id')({
  server: {
    handlers: {
      PATCH: async ({ request, params }) => {
        const id = Number(params.id)
        const body = await request.json()
        const update: Record<string, unknown> = { updatedAt: new Date() }
        if (body.status) update.status = body.status
        if (body.financeStatus) update.financeStatus = body.financeStatus
        if (body.expectedDeliveryDate) update.expectedDeliveryDate = new Date(body.expectedDeliveryDate)

        const [booking] = await db.update(bookings).set(update).where(eq(bookings.id, id)).returning()
        if (!booking) return Response.json({ error: 'Booking not found' }, { status: 404 })
        return Response.json(booking)
      },
    },
  },
})
