import { createFileRoute } from '@tanstack/react-router'

// Reports which integrations are configured, without ever exposing secret values.
export const Route = createFileRoute('/api/settings')({
  server: {
    handlers: {
      GET: async () => {
        return Response.json({
          meta: {
            configured: !!process.env.META_APP_SECRET && !!process.env.META_PAGE_ACCESS_TOKEN,
            webhookVerifyTokenSet: !!process.env.META_WEBHOOK_VERIFY_TOKEN,
            webhookPath: '/api/webhooks/meta',
          },
          whatsapp: {
            configured: !!process.env.WHATSAPP_TOKEN && !!process.env.WHATSAPP_PHONE_NUMBER_ID,
          },
        })
      },
    },
  },
})
