import { HeadContent, Scripts, createRootRoute, Link } from '@tanstack/react-router'
import { Car, LayoutDashboard, Users, CalendarCheck, Truck, Bell, Settings } from 'lucide-react'

import '../styles.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      {
        charSet: 'utf-8',
      },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1',
      },
      {
        title: 'AutoTrack CRM — Lead to Delivery Journey',
      },
    ],
  }),
  shellComponent: RootDocument,
})

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/leads', label: 'Leads', icon: Users },
  { to: '/bookings', label: 'Bookings', icon: CalendarCheck },
  { to: '/deliveries', label: 'Deliveries', icon: Truck },
  { to: '/followups', label: 'Follow-ups', icon: Bell },
  { to: '/settings', label: 'Settings', icon: Settings },
] as const

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        <div className="min-h-screen flex bg-gray-50">
          <aside className="w-60 shrink-0 bg-slate-900 text-slate-100 flex flex-col">
            <div className="flex items-center gap-2 px-5 py-5 border-b border-slate-800">
              <Car className="w-6 h-6 text-emerald-400" />
              <span className="font-bold text-lg">AutoTrack</span>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1">
              {NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                  activeProps={{ className: 'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium bg-emerald-600 text-white' }}
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="px-5 py-4 text-xs text-slate-500 border-t border-slate-800">
              Lead → Showroom → Delivery
              <br />
              Journey Tracker
            </div>
          </aside>
          <main className="flex-1 min-w-0">{children}</main>
        </div>
        <Scripts />
      </body>
    </html>
  )
}
