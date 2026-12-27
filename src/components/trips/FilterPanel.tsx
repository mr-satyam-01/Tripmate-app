'use client'

import { useRef } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import { BUDGETS, monthLabel } from '@/lib/trips'
import { NO_FILTERS, panelCount, type Filters } from './filters'

type Props = {
  filters: Filters
  months: string[]
  resultCount: number
  onChange: (change: Partial<Filters>) => void
}

export function FilterPanel({ filters, months, resultCount, onChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const count = panelCount(filters)

  const toggle = (label: string, checked: boolean, set: (on: boolean) => void) => (
    <label className="flex items-center justify-between py-1 font-medium text-gray-800">
      {label}
      <input type="checkbox" checked={checked} onChange={(e) => set(e.target.checked)} className="h-6 w-6 accent-primary-600" />
    </label>
  )

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-800 hover:border-gray-400"
      >
        <SlidersHorizontal className="h-4 w-4" aria-hidden />
        Filters{count > 0 && ` (${count})`}
      </button>

      <dialog
        ref={dialog}
        aria-label="Filter trips"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-0 mt-auto max-h-[90dvh] w-full max-w-none overflow-y-auto rounded-t-[1.75rem] bg-white text-gray-900 md:m-auto md:max-w-md md:rounded-[1.75rem]"
      >
        <div className="p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-bold">Filter trips</h2>
            <button type="button" aria-label="Close filters" onClick={() => dialog.current?.close()} className="-mr-2 rounded-full p-2 hover:bg-gray-100">
              <X className="h-6 w-6" aria-hidden />
            </button>
          </div>

          <div className="space-y-4">
            <label className="block">
              <span className="field-label">Destination</span>
              <input className="field" value={filters.location} onChange={(e) => onChange({ location: e.target.value })} placeholder="Goa, Manali, Jaipur" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="field-label">Month</span>
                <select className="field" value={filters.month} onChange={(e) => onChange({ month: e.target.value })}>
                  <option value="">Any month</option>
                  {months.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
                </select>
              </label>
              <label className="block">
                <span className="field-label">Budget</span>
                <select className="field" value={filters.budget} onChange={(e) => onChange({ budget: e.target.value })}>
                  <option value="">Any budget</option>
                  {BUDGETS.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
                </select>
              </label>
            </div>
            <label className="block">
              <span className="field-label">Host&apos;s interests</span>
              <input className="field" value={filters.interests} onChange={(e) => onChange({ interests: e.target.value })} placeholder="Trekking, food" />
            </label>
            <label className="block">
              <span className="field-label">Who can join</span>
              <select className="field" value={filters.audience} onChange={(e) => onChange({ audience: e.target.value as Filters['audience'] })}>
                <option value="">All trips</option>
                <option value="female_only">Women only</option>
                <option value="male_only">Men only</option>
              </select>
            </label>
            {toggle('Hosted by women', filters.gender === 'female', (on) => onChange({ gender: on ? 'female' : '' }))}
            {toggle('Verified hosts', filters.verified === 'true', (on) => onChange({ verified: on ? 'true' : '' }))}
          </div>

          <div className="mt-6 flex gap-3">
            <button type="button" className="btn-quiet" onClick={() => onChange({ ...NO_FILTERS, mood: filters.mood })}>Clear</button>
            <button type="button" className="btn-primary flex-1" onClick={() => dialog.current?.close()}>
              {resultCount === 1 ? 'Show 1 trip' : `Show ${resultCount} trips`}
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}
