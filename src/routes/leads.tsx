import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { Plus, Phone } from 'lucide-react'
import { LEAD_STAGES, STAGE_LABELS, type LeadStage } from '../lib/journey'

export const Route = createFileRoute('/leads')({
  component: LeadsPage,
})

type Lead = {
  id: number
  name: string
  mobile: string
  vehicleInterest: string | null
  vehicleCategory: string
  brand: string | null
  branch: string | null
  adSource: string | null
  stage: LeadStage
}

const emptyForm = {
  name: '',
  mobile: '',
  vehicleCategory: 'PASSENGER',
  vehicleInterest: '',
  brand: '',
  branch: '',
  adSource: 'Website',
}

function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)

  const load = () => {
    setLoading(true)
    fetch('/api/leads')
      .then((r) => r.json())
      .then(setLeads)
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  async function createLead(e: React.FormEvent) {
    e.preventDefault()
    await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setForm(emptyForm)
    setShowForm(false)
    load()
  }

  async function moveStage(id: number, stage: LeadStage) {
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, stage } : l)))
    await fetch(`/api/leads/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage }),
    })
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Leads</h1>
          <p className="text-gray-500">Facebook / Meta leads flow in automatically via the webhook</p>
        </div>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700"
        >
          <Plus className="w-4 h-4" /> New Lead
        </button>
      </div>

      {showForm && (
        <form onSubmit={createLead} className="bg-white rounded-xl shadow-sm p-6 mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <input required placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="border rounded-lg px-3 py-2 text-sm" />
          <input required placeholder="Mobile" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className="border rounded-lg px-3 py-2 text-sm" />
          <select value={form.vehicleCategory} onChange={(e) => setForm({ ...form, vehicleCategory: e.target.value })} className="border rounded-lg px-3 py-2 text-sm">
            <option value="PASSENGER">Passenger</option>
            <option value="COMMERCIAL">Commercial</option>
          </select>
          <input placeholder="Vehicle interest" value={form.vehicleInterest} onChange={(e) => setForm({ ...form, vehicleInterest: e.target.value })} className="border rounded-lg px-3 py-2 text-sm" />
          <input placeholder="Brand" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="border rounded-lg px-3 py-2 text-sm" />
          <input placeholder="Branch / showroom" value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} className="border rounded-lg px-3 py-2 text-sm" />
          <button type="submit" className="sm:col-span-3 bg-slate-900 text-white rounded-lg py-2 text-sm font-medium hover:bg-slate-800">
            Save Lead
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-gray-500">Loading…</p>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {LEAD_STAGES.map((stage) => (
            <div key={stage} className="bg-white rounded-xl shadow-sm p-4 w-72 shrink-0">
              <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center justify-between">
                {STAGE_LABELS[stage]}
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                  {leads.filter((l) => l.stage === stage).length}
                </span>
              </h3>
              <div className="space-y-3">
                {leads
                  .filter((l) => l.stage === stage)
                  .map((lead) => (
                    <div key={lead.id} className="border rounded-lg p-3 text-sm">
                      <Link to="/leads/$id" params={{ id: String(lead.id) }} className="font-medium text-gray-900 hover:text-emerald-600">
                        {lead.name}
                      </Link>
                      <p className="text-gray-500 flex items-center gap-1 mt-1">
                        <Phone className="w-3 h-3" /> {lead.mobile}
                      </p>
                      {lead.vehicleInterest && <p className="text-gray-500">{lead.vehicleInterest}</p>}
                      <p className="text-xs text-gray-400 mt-1">{lead.adSource}</p>
                      <select
                        value={lead.stage}
                        onChange={(e) => moveStage(lead.id, e.target.value as LeadStage)}
                        className="mt-2 w-full text-xs border rounded px-2 py-1"
                      >
                        {LEAD_STAGES.map((s) => (
                          <option key={s} value={s}>
                            {STAGE_LABELS[s]}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
