import { createFileRoute } from '@tanstack/react-router'
import { db } from '../../../db/index.js'
import { leads, bookings, deliveries } from '../../../db/schema.js'
import { sql } from 'drizzle-orm'
import { LEAD_STAGES } from '../../lib/journey.js'

export const Route = createFileRoute('/api/analytics')({
  server: {
    handlers: {
      GET: async () => {
        const [stageCounts, brandCounts, sourceCounts, categoryCounts, totals] = await Promise.all([
          db.select({ stage: leads.stage, count: sql<number>`count(*)::int` }).from(leads).groupBy(leads.stage),
          db.select({ brand: leads.brand, count: sql<number>`count(*)::int` }).from(leads).groupBy(leads.brand),
          db.select({ source: leads.adSource, count: sql<number>`count(*)::int` }).from(leads).groupBy(leads.adSource),
          db
            .select({ category: leads.vehicleCategory, count: sql<number>`count(*)::int` })
            .from(leads)
            .groupBy(leads.vehicleCategory),
          db
            .select({
              totalLeads: sql<number>`count(*)::int`,
              totalBookings: sql<number>`(select count(*)::int from ${bookings})`,
              totalDeliveries: sql<number>`(select count(*)::int from ${deliveries})`,
            })
            .from(leads),
        ])

        const byStage: Record<string, number> = {}
        for (const s of LEAD_STAGES) byStage[s] = 0
        for (const row of stageCounts) if (row.stage) byStage[row.stage] = row.count

        return Response.json({
          totals: totals[0] || { totalLeads: 0, totalBookings: 0, totalDeliveries: 0 },
          byStage,
          byBrand: brandCounts,
          bySource: sourceCounts,
          byCategory: categoryCounts,
        })
      },
    },
  },
})
