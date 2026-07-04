import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

export const Route = createFileRoute('/bookings')({
  component: BookingsPage,
})

type Booking = {
  id: number
  leadId: number
  vehicle: string
  amount: number | null
  advanceAmount: number | null
  financeStatus: string
  status: string
  bookingDate: string
  expectedDeliveryDate: string | null
}

function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([])

  useEffect(() => {
    fetch('/api/bookings').then((r) => r.json()).then(setBookings)
  }, [])

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-1">Bookings</h1>
      <p className="text-gray-500 mb-6">Confirmed vehicle bookings awaiting delivery</p>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-left">
            <tr>
              <th className="px-4 py-3">Lead</th>
              <th className="px-4 py-3">Vehicle</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Finance</th>
              <th className="px-4 py-3">Expected Delivery</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id} className="border-t">
                <td className="px-4 py-3">#{b.leadId}</td>
                <td className="px-4 py-3">{b.vehicle}</td>
                <td className="px-4 py-3">{b.amount ? `₹${b.amount.toLocaleString()}` : '—'}</td>
                <td className="px-4 py-3">{b.financeStatus}</td>
                <td className="px-4 py-3">{b.expectedDeliveryDate ? new Date(b.expectedDeliveryDate).toLocaleDateString() : '—'}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs ${b.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                    {b.status}
                  </span>
                </td>
              </tr>
            ))}
            {bookings.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                  No bookings yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
