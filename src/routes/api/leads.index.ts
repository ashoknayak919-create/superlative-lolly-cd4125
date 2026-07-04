import { createFileRoute } from '@tanstack/react-router'
import { db } from '../../../db/index.js'
import { leads, journeyEvents } from '../../../db/schema.js'
import { desc, eq, and, gte } from 'drizzle-orm'
import { scheduleNewLeadFollowups } from '../../lib/followupRules.js'

export const Route = createFileRoute('/api/leads/')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url)
        const stage = url.searchParams.get('stage')
        const brand = url.searchParams.get('brand')
        const branch = url.searchParams.get('branch')

        const conditions = []
        if (stage) conditions.push(eq(leads.stage, stage))
        if (brand) conditions.push(eq(leads.brand, brand))
        if (branch) conditions.push(eq(leads.branch, branch))

        const rows = await db
          .select()
          .from(leads)
          .where(conditions.length ? and(...conditions) : undefined)
          .orderBy(desc(leads.createdAt))
          .limit(500)

        return Response.json(rows)
      },

      POST: async ({ request }) => {
        const body = await request.json()
        if (!body.name || !body.mobile) {
          return Response.json({ error: 'name and mobile are required' }, { status: 400 })
        }

        // Dedupe: same mobile number within the last 24 hours is treated as a duplicate lead.
        const since = new Date(Date.now() - 24 * 60 * 60 * 1000)
        const existing = await db
          .select({ id: leads.id })
          .from(leads)
          .where(and(eq(leads.mobile, body.mobile), gte(leads.createdAt, since)))
          .limit(1)

        if (existing.length) {
          return Response.json({ duplicate: true, leadId: existing[0].id }, { status: 200 })
        }

        const [lead] = await db
          .insert(leads)
          .values({
            name: body.name,
            mobile: body.mobile,
            email: body.email,
            city: body.city,
            vehicleCategory: body.vehicleCategory || 'PASSENGER',
            vehicleInterest: body.vehicleInterest,
            brand: body.brand,
            branch: body.branch,
            adSource: body.adSource || 'Website',
            financeNeeded: body.financeNeeded || 'Maybe',
            metaLeadId: body.metaLeadId,
            metaAdId: body.metaAdId,
            metaCampaignName: body.metaCampaignName,
          })
          .returning()

        await db.insert(journeyEvents).values({ leadId: lead.id, stage: 'NEW', note: 'Lead captured' })
        await scheduleNewLeadFollowups(lead.id)

        return Response.json(lead, { status: 201 })
      },
    },
  },
})
