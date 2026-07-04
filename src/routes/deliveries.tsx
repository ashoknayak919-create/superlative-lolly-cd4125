import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

export const Route = createFileRoute('/deliveries')({
  component: DeliveriesPage,
})

type Delivery = {
  id: number
  bookingId: number
  leadId: number
  deliveryDate: string | null
  regNumber: string | null
  invoiceNumber: string | null
  deliveredBy: string | null
  status: string
}

function DeliveriesPage() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([])

  useEffect(() => {
    fetch('/api/deliveries').then((r) => r.json()).then(setDeliveries)
  }, [])

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-1">Deliveries</h1>
      <p className="text-gray-500 mb-6">Completed handovers — end of the customer journey, start of the service lifecycle</p>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-500 text-left">
            <tr>
              <th className="px-4 py-3">Lead</th>
              <th className="px-4 py-3">Booking</th>
              <th className="px-4 py-3">Delivery Date</th>
              <th className="px-4 py-3">Reg. Number</th>
              <th className="px-4 py-3">Invoice</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {deliveries.map((d) => (
              <tr key={d.id} className="border-t">
                <td className="px-4 py-3">#{d.leadId}</td>
                <td className="px-4 py-3">#{d.bookingId}</td>
                <td className="px-4 py-3">{d.deliveryDate ? new Date(d.deliveryDate).toLocaleDateString() : '—'}</td>
                <td className="px-4 py-3">{d.regNumber || 'Pending'}</td>
                <td className="px-4 py-3">{d.invoiceNumber || '—'}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-1 rounded-full text-xs bg-emerald-100 text-emerald-700">{d.status}</span>
                </td>
              </tr>
            ))}
            {deliveries.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                  No deliveries yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
