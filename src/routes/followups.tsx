import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Bell, Clock } from 'lucide-react'

export const Route = createFileRoute('/followups')({
  component: FollowupsPage,
})

type Followup = {
  id: number
  leadId: number
  leadName: string
  leadMobile: string
  type: string
  label: string
  channel: string
  scheduledFor: string
  status: string
}

const TYPE_DESCRIPTIONS: Record<string, string> = {
  NO_CONTACT_ALERT: 'Alert sales team — lead has not been contacted',
  COLD_LEAD_REENGAGE: 'Re-engagement nudge for a cooling lead',
  POST_VISIT_48H: 'Post-showroom-visit check-in',
  POST_VISIT_5D: 'Post-showroom-visit check-in',
  POST_VISIT_10D: 'Post-showroom-visit check-in',
  REVIEW_REQUEST: 'Ask for a review after delivery',
  SERVICE_REMINDER: 'First-service reminder',
}

function FollowupsPage() {
  const [followups, setFollowups] = useState<Followup[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/followups?status=PENDING')
      .then((r) => r.json())
      .then(setFollowups)
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-1 flex items-center gap-2">
        <Bell className="w-7 h-7 text-emerald-600" /> Follow-up Queue
      </h1>
      <p className="text-gray-500 mb-6">
        Auto-scheduled WhatsApp / Meta Business follow-ups. A scheduled function sends these every 15 minutes as they come due.
      </p>

      {loading ? (
        <p className="text-gray-500">Loading…</p>
      ) : (
        <div className="bg-white rounded-xl shadow-sm divide-y">
          {followups.map((f) => (
            <div key={f.id} className="px-5 py-4 flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">{f.leadName} <span className="text-gray-400">· {f.leadMobile}</span></p>
                <p className="text-sm text-gray-500">{f.label} — {TYPE_DESCRIPTIONS[f.type] || f.type}</p>
              </div>
              <div className="text-right text-sm text-gray-500 flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {new Date(f.scheduledFor).toLocaleString()}
              </div>
            </div>
          ))}
          {followups.length === 0 && <p className="px-5 py-6 text-center text-gray-400">No pending follow-ups.</p>}
        </div>
      )}
    </div>
  )
}
