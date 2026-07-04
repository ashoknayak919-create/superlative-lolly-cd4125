import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar, Doughnut } from 'react-chartjs-2'
import { Users, CalendarCheck, Truck, TrendingUp } from 'lucide-react'
import { STAGE_LABELS, LEAD_STAGES } from '../lib/journey'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend)

export const Route = createFileRoute('/')({
  component: Home,
})

type Analytics = {
  totals: { totalLeads: number; totalBookings: number; totalDeliveries: number }
  byStage: Record<string, number>
  byBrand: { brand: string | null; count: number }[]
  bySource: { source: string | null; count: number }[]
}

function Home() {
  const [data, setData] = useState<Analytics | null>(null)

  useEffect(() => {
    fetch('/api/analytics')
      .then((r) => r.json())
      .then(setData)
      .catch(() => setData(null))
  }, [])

  const conversionRate =
    data && data.totals.totalLeads > 0
      ? ((data.totals.totalDeliveries / data.totals.totalLeads) * 100).toFixed(1)
      : '0.0'

  const stats = [
    { title: 'Total Leads', value: data?.totals.totalLeads ?? '—', icon: Users, color: 'bg-blue-500' },
    { title: 'Active Bookings', value: data?.totals.totalBookings ?? '—', icon: CalendarCheck, color: 'bg-amber-500' },
    { title: 'Deliveries', value: data?.totals.totalDeliveries ?? '—', icon: Truck, color: 'bg-emerald-500' },
    { title: 'Lead → Delivery Rate', value: `${conversionRate}%`, icon: TrendingUp, color: 'bg-violet-500' },
  ]

  const funnelData = {
    labels: LEAD_STAGES.map((s) => STAGE_LABELS[s]),
    datasets: [
      {
        label: 'Leads',
        data: data ? LEAD_STAGES.map((s) => data.byStage[s] || 0) : LEAD_STAGES.map(() => 0),
        backgroundColor: 'rgba(16, 185, 129, 0.75)',
        borderRadius: 6,
      },
    ],
  }

  const brandData = {
    labels: data?.byBrand.map((b) => b.brand || 'Unspecified') ?? [],
    datasets: [
      {
        data: data?.byBrand.map((b) => b.count) ?? [],
        backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'],
        borderWidth: 0,
      },
    ],
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-1">Lead → Delivery Journey Tracker</h1>
      <p className="text-gray-500 mb-8">Automotive retail — passenger &amp; commercial vehicles</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <div key={stat.title} className="bg-white rounded-xl shadow-sm p-6 flex items-center gap-4">
            <div className={`${stat.color} p-3 rounded-lg`}>
              <stat.icon className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm text-gray-500">{stat.title}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Lead Funnel by Stage</h2>
          <Bar
            data={funnelData}
            options={{
              responsive: true,
              plugins: { legend: { display: false } },
              scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
            }}
          />
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Leads by Brand</h2>
          <Doughnut data={brandData} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} />
        </div>
      </div>
    </div>
  )
}
