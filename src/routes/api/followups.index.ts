import { createFileRoute } from '@tanstack/react-router'
import { db } from '../../../db/index.js'
import { followups, leads } from '../../../db/schema.js'
import { eq, asc } from 'drizzle-orm'

export const Route = createFileRoute('/api/followups/')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url)
        const status = url.searchParams.get('status') || 'PENDING'

        const rows = await db
          .select({
            id: followups.id,
            leadId: followups.leadId,
            type: followups.type,
            label: followups.label,
            channel: followups.channel,
            scheduledFor: followups.scheduledFor,
            status: followups.status,
            leadName: leads.name,
            leadMobile: leads.mobile,
          })
          .from(followups)
          .innerJoin(leads, eq(followups.leadId, leads.id))
          .where(eq(followups.status, status))
          .orderBy(asc(followups.scheduledFor))
          .limit(200)

        return Response.json(rows)
      },
    },
  },
})
