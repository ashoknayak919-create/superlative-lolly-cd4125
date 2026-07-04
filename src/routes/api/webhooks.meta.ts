import { createFileRoute } from '@tanstack/react-router'
import { db } from '../../../db/index.js'
import { leads, journeyEvents, webhookLogs } from '../../../db/schema.js'
import { and, eq, gte } from 'drizzle-orm'
import { scheduleNewLeadFollowups } from '../../lib/followupRules.js'

// Facebook / Meta Business Lead Ads + Messenger webhook.
// Verification: https://developers.facebook.com/docs/graph-api/webhooks/getting-started
export const Route = createFileRoute('/api/webhooks/meta')({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url)
        const mode = url.searchParams.get('hub.mode')
        const token = url.searchParams.get('hub.verify_token')
        const challenge = url.searchParams.get('hub.challenge')

        const expected = process.env.META_WEBHOOK_VERIFY_TOKEN
        if (mode === 'subscribe' && expected && token === expected) {
          return new Response(challenge || '', { status: 200 })
        }
        return new Response('Forbidden', { status: 403 })
      },

      POST: async ({ request }) => {
        const payload = await request.json()
        await db.insert(webhookLogs).values({ source: 'meta_lead_ad', payload })

        try {
          const entries = payload.entry || []
          for (const entry of entries) {
            const changes = entry.changes || []
            for (const change of changes) {
              if (change.field !== 'leadgen') continue
              const leadgenId = change.value?.leadgen_id
              const adId = change.value?.ad_id
              const formId = change.value?.form_id

              // In production, fetch full lead details from Graph API using leadgenId + META_PAGE_ACCESS_TOKEN.
              // Here we accept whatever contact fields Meta already included in the payload.
              const name = change.value?.field_data?.find((f: any) => f.name === 'full_name')?.values?.[0] || 'Meta Lead'
              const mobile = change.value?.field_data?.find((f: any) => f.name === 'phone_number')?.values?.[0]

              if (!mobile) continue

              const since = new Date(Date.now() - 24 * 60 * 60 * 1000)
              const existing = await db
                .select({ id: leads.id })
                .from(leads)
                .where(and(eq(leads.mobile, mobile), gte(leads.createdAt, since)))
                .limit(1)

              if (existing.length) continue

              const [lead] = await db
                .insert(leads)
                .values({
                  name,
                  mobile,
                  adSource: 'Meta Ads',
                  metaLeadId: leadgenId,
                  metaAdId: adId,
                  metaCampaignName: formId,
                })
                .returning()

              await db.insert(journeyEvents).values({ leadId: lead.id, stage: 'NEW', note: 'Captured from Meta Lead Ads' })
              await scheduleNewLeadFollowups(lead.id)
            }
          }
        } catch (err) {
          console.error('Meta webhook processing error:', err)
        }

        return Response.json({ received: true })
      },
    },
  },
})
