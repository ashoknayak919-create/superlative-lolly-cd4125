import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { ArrowLeft, Car, CalendarCheck } from 'lucide-react'
import { LEAD_STAGES, STAGE_LABELS, type LeadStage } from '../lib/journey'

export const Route = createFileRoute('/leads/$id')({
  component: LeadDetail,
})

type Detail = {
  lead: {
    id: number
    name: string
    mobile: string
    email: string | null
    city: string | null
    vehicleInterest: string | null
    vehicleCategory: string
    brand: string | null
    branch: string | null
    stage: LeadStage
    financeNeeded: string | null
  }
  events: { id: number; stage: string; note: string | null; createdAt: string }[]
  bookings: { id: number; vehicle: string; amount: number | null; status: string }[]
  deliveries: { id: number; deliveryDate: string | null; regNumber: string | null; status: string }[]
  followups: { id: number; type: string; label: string; scheduledFor: string; status: string }[]
}

function LeadDetail() {
  const { id } = Route.useParams()
  const [data, setData] = useState<Detail | null>(null)
  const [bookingForm, setBookingForm] = useState({ vehicle: '', amount: '', advanceAmount: '' })

  const load = () => {
    fetch(`/api/leads/${id}`)
      .then((r) => r.json())
      .then(setData)
  }

  useEffect(load, [id])

  async function moveStage(stage: LeadStage) {
    await fetch(`/api/leads/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage }),
    })
    load()
  }

  async function createBooking(e: React.FormEvent) {
    e.preventDefault()
    await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        leadId: Number(id),
        vehicle: bookingForm.vehicle,
        amount: bookingForm.amount ? Number(bookingForm.amount) : null,
        advanceAmount: bookingForm.advanceAmount ? Number(bookingForm.advanceAmount) : null,
      }),
    })
    setBookingForm({ vehicle: '', amount: '', advanceAmount: '' })
    load()
  }

  async function markDelivered(bookingId: number) {
    await fetch('/api/deliveries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookingId }),
    })
    load()
  }

  if (!data) return <div className="p-8 text-gray-500">Loading…</div>

  const { lead } = data

  return (
    <div className="p-8">
      <Link to="/leads" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800 mb-4">
        <ArrowLeft className="w-4 h-4" /> Back to leads
      </Link>

      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{lead.name}</h1>
            <p className="text-gray-500">{lead.mobile} {lead.email ? `· ${lead.email}` : ''}</p>
            <p className="text-gray-500">{lead.vehicleInterest} ({lead.vehicleCategory}) · {lead.brand} · {lead.branch}</p>
          </div>
          <select
            value={lead.stage}
            onChange={(e) => moveStage(e.target.value as LeadStage)}
            className="border rounded-lg px-3 py-2 text-sm font-medium"
          >
            {LEAD_STAGES.map((s) => (
              <option key={s} value={s}>
                {STAGE_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Journey Timeline</h2>
          <ol className="space-y-3">
            {data.events.map((ev) => (
              <li key={ev.id} className="flex gap-3 text-sm">
                <span className="w-2 h-2 mt-1.5 rounded-full bg-emerald-500 shrink-0" />
                <div>
                  <p className="font-medium text-gray-800">{STAGE_LABELS[ev.stage as LeadStage] || ev.stage}</p>
                  {ev.note && <p className="text-gray-500">{ev.note}</p>}
                  <p className="text-xs text-gray-400">{new Date(ev.createdAt).toLocaleString()}</p>
                </div>
              </li>
            ))}
            {data.events.length === 0 && <p className="text-gray-400 text-sm">No events yet.</p>}
          </ol>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Car className="w-4 h-4" /> Bookings
            </h2>
            {data.bookings.map((b) => (
              <div key={b.id} className="border rounded-lg p-3 text-sm mb-2 flex items-center justify-between">
                <div>
                  <p className="font-medium">{b.vehicle}</p>
                  <p className="text-gray-500">{b.amount ? `₹${b.amount.toLocaleString()}` : 'Amount TBD'} · {b.status}</p>
                </div>
                {b.status === 'ACTIVE' && (
                  <button onClick={() => markDelivered(b.id)} className="text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-lg">
                    Mark Delivered
                  </button>
                )}
              </div>
            ))}
            <form onSubmit={createBooking} className="grid grid-cols-3 gap-2 mt-3">
              <input required placeholder="Vehicle" value={bookingForm.vehicle} onChange={(e) => setBookingForm({ ...bookingForm, vehicle: e.target.value })} className="border rounded-lg px-2 py-1.5 text-sm col-span-1" />
              <input placeholder="Amount" value={bookingForm.amount} onChange={(e) => setBookingForm({ ...bookingForm, amount: e.target.value })} className="border rounded-lg px-2 py-1.5 text-sm" />
              <input placeholder="Advance" value={bookingForm.advanceAmount} onChange={(e) => setBookingForm({ ...bookingForm, advanceAmount: e.target.value })} className="border rounded-lg px-2 py-1.5 text-sm" />
              <button type="submit" className="col-span-3 bg-slate-900 text-white rounded-lg py-1.5 text-sm">
                Add Booking
              </button>
            </form>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <CalendarCheck className="w-4 h-4" /> Upcoming Follow-ups
            </h2>
            {data.followups
              .filter((f) => f.status === 'PENDING')
              .map((f) => (
                <div key={f.id} className="text-sm border-b py-2 last:border-0">
                  <p className="font-medium">{f.label}</p>
                  <p className="text-gray-400 text-xs">{new Date(f.scheduledFor).toLocaleString()}</p>
                </div>
              ))}
            {data.followups.filter((f) => f.status === 'PENDING').length === 0 && (
              <p className="text-gray-400 text-sm">No pending follow-ups.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
