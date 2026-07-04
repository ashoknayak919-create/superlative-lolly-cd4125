import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'

export const Route = createFileRoute('/settings')({
  component: SettingsPage,
})

type Settings = {
  meta: { configured: boolean; webhookVerifyTokenSet: boolean; webhookPath: string }
  whatsapp: { configured: boolean }
}

function Badge({ ok }: { ok: boolean }) {
  return ok ? (
    <span className="flex items-center gap-1 text-emerald-600 text-sm font-medium">
      <CheckCircle2 className="w-4 h-4" /> Configured
    </span>
  ) : (
    <span className="flex items-center gap-1 text-gray-400 text-sm font-medium">
      <XCircle className="w-4 h-4" /> Not configured
    </span>
  )
}

function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null)

  useEffect(() => {
    fetch('/api/settings').then((r) => r.json()).then(setSettings)
  }, [])

  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-3xl font-bold text-gray-900 mb-1">Integrations</h1>
      <p className="text-gray-500 mb-6">Connect Meta Business (Facebook Lead Ads) and WhatsApp Cloud API</p>

      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold text-gray-900">Meta / Facebook Lead Ads</h2>
          {settings && <Badge ok={settings.meta.configured} />}
        </div>
        <p className="text-sm text-gray-500 mb-3">
          In Meta Business Suite → Developer Settings → Webhooks, subscribe your app to the{' '}
          <code className="bg-gray-100 px-1 rounded">leadgen</code> field and point it at:
        </p>
        <code className="block bg-gray-900 text-emerald-300 text-sm px-3 py-2 rounded-lg">/api/webhooks/meta</code>
        <p className="text-sm text-gray-500 mt-3">
          Set these environment variables on the site: <code className="bg-gray-100 px-1 rounded">META_APP_SECRET</code>,{' '}
          <code className="bg-gray-100 px-1 rounded">META_PAGE_ACCESS_TOKEN</code>, and{' '}
          <code className="bg-gray-100 px-1 rounded">META_WEBHOOK_VERIFY_TOKEN</code> (used during webhook verification).
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold text-gray-900">WhatsApp Cloud API</h2>
          {settings && <Badge ok={settings.whatsapp.configured} />}
        </div>
        <p className="text-sm text-gray-500 mb-3">
          Used to send booking confirmations, showroom-visit reminders, and post-delivery follow-ups automatically.
        </p>
        <p className="text-sm text-gray-500">
          Set <code className="bg-gray-100 px-1 rounded">WHATSAPP_TOKEN</code> and{' '}
          <code className="bg-gray-100 px-1 rounded">WHATSAPP_PHONE_NUMBER_ID</code> from your Meta Business WhatsApp
          Cloud API app. Without these, messages are logged in demo mode instead of sent.
        </p>
      </div>
    </div>
  )
}
