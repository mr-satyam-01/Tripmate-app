'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Scene } from '@/components/ui/Scene'
import {
  BUDGETS, MOODS, isPast, matchScore, monthKey, monthLabel,
  type RequestStatus, type Trip, type Viewer,
} from '@/lib/trips'
import { FilterPanel } from './FilterPanel'
import { TripCard } from './TripCard'
import { NO_FILTERS, applyFilters, toQuery, type Filters } from './filters'

type Props = {
  kind: 'duo' | 'group'
  title: string
  viewer: Viewer
  trips: Trip[]
  today: string
  initialFilters: Filters
  initialStatuses: Record<string, RequestStatus>
  initialUnread: Record<string, number>
  requestToJoin: (tripId: string) => Promise<{ success: boolean; error?: string }>
}

export function TripBoard({ kind, title, viewer, trips, today, initialFilters, initialStatuses, initialUnread, requestToJoin }: Props) {
  const [filters, setFilters] = useState(initialFilters)
  const [statuses, setStatuses] = useState(initialStatuses)
  const [unread, setUnread] = useState(initialUnread)
  const [sending, setSending] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const list = useRef<HTMLUListElement>(null)
  const results = useRef<HTMLDivElement>(null)

  const change = (next: Partial<Filters>) => {
    setFilters((prev) => ({ ...prev, ...next }))
    list.current?.scrollTo({ top: 0, behavior: 'instant' })
  }

  // Filtering happens here with no request; the address is updated so it can be shared.
  useEffect(() => {
    const timer = setTimeout(() => {
      const url = window.location.pathname + toQuery(filters)
      if (url !== window.location.pathname + window.location.search) window.history.replaceState(null, '', url)
    }, 300)
    return () => clearTimeout(timer)
  }, [filters])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(null), 4000)
    return () => clearTimeout(timer)
  }, [notice])

  // Live updates. The Supabase client is loaded after the page is usable.
  useEffect(() => {
    let stop: (() => void) | undefined
    let cancelled = false
    const timer = setTimeout(async () => {
      const { createClient } = await import('@/lib/supabase/client')
      if (cancelled) return
      const supabase = createClient()
      const channel = supabase
        .channel(`${kind}_board`)
        .on('postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'duo_trip_requests', filter: `user_id=eq.${viewer.id}` },
          ({ new: row }) => setStatuses((prev) => ({ ...prev, [row.trip_id]: row.status })))
        .on('postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'messages', filter: `receiver_id=eq.${viewer.id}` },
          ({ new: row }) => setUnread((prev) => ({ ...prev, [row.sender_id]: (prev[row.sender_id] ?? 0) + 1 })))
        .subscribe()
      stop = () => { supabase.removeChannel(channel) }
    }, 1500)
    return () => { cancelled = true; clearTimeout(timer); stop?.() }
  }, [kind, viewer.id])

  // Best matches first, with trips that are already over at the end
  const ranked = useMemo(
    () => trips
      .map((trip) => ({ trip, score: matchScore(trip, viewer), ended: isPast(trip, today) }))
      .sort((a, b) => Number(a.ended) - Number(b.ended) || b.score - a.score),
    [trips, viewer, today],
  )
  const visible = useMemo(() => {
    const keep = new Set(applyFilters(trips, filters, viewer))
    return ranked.filter(({ trip }) => keep.has(trip))
  }, [ranked, trips, filters, viewer])
  const months = useMemo(
    () => [...new Set(trips.filter((t) => !isPast(t, today)).map((t) => monthKey(t.start_date)))].sort(),
    [trips, today],
  )

  const handleRequest = async (trip: Trip) => {
    setSending(trip.id)
    try {
      const res = await requestToJoin(trip.id)
      if (res.success) {
        setStatuses((prev) => ({ ...prev, [trip.id]: 'pending' }))
        setNotice(`Request sent to ${trip.users?.name || 'the host'}`)
      } else {
        setNotice(`Request not sent. ${res.error ?? 'Try again.'}`)
      }
    } catch {
      setNotice('Request not sent. Check your connection and try again.')
    } finally {
      setSending(null)
    }
  }

  const goToNext = (button: HTMLElement) =>
    button.closest('li')?.nextElementSibling?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const moodButtons = [{ id: '' as const, label: 'All' }, ...MOODS]

  return (
    <div className="md:pt-6">
      {/* Search, tablet and up. The view changes with the kind of place you pick. */}
      <section className="relative hidden overflow-hidden rounded-[2rem] md:block">
        <Scene key={filters.mood || 'road'} mood={filters.mood || 'road'} wide className="scene-in absolute inset-0" />
        <div className="relative flex min-h-[23rem] flex-col justify-between p-8 lg:p-10">
          <h1 className={`max-w-xl text-5xl font-bold leading-none tracking-tight lg:text-6xl ${filters.mood === 'city' ? 'text-white' : ''}`}>{title}</h1>
          <form
            className="flex items-stretch rounded-3xl bg-white p-2"
            onSubmit={(e) => { e.preventDefault(); results.current?.scrollIntoView({ behavior: 'smooth' }) }}
          >
            <label className="min-w-0 flex-[1.4] rounded-2xl px-4 py-2 focus-within:bg-gray-50">
              <span className="block text-sm text-gray-500">Where to</span>
              <input
                value={filters.location}
                onChange={(e) => change({ location: e.target.value })}
                placeholder="Anywhere"
                className="w-full bg-transparent font-display text-xl font-semibold placeholder:text-gray-900 focus:outline-none"
              />
            </label>
            <label className="min-w-0 flex-1 rounded-2xl border-l border-gray-100 px-4 py-2 focus-within:bg-gray-50">
              <span className="block text-sm text-gray-500">When</span>
              <select value={filters.month} onChange={(e) => change({ month: e.target.value })} className="-ml-1 w-full bg-transparent font-display text-xl font-semibold focus:outline-none">
                <option value="">Any month</option>
                {months.map((m) => <option key={m} value={m}>{monthLabel(m)}</option>)}
              </select>
            </label>
            <label className="min-w-0 flex-1 rounded-2xl border-l border-gray-100 px-4 py-2 focus-within:bg-gray-50">
              <span className="block text-sm text-gray-500">Budget</span>
              <select value={filters.budget} onChange={(e) => change({ budget: e.target.value })} className="-ml-1 w-full bg-transparent font-display text-xl font-semibold focus:outline-none">
                <option value="">Any budget</option>
                {BUDGETS.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
              </select>
            </label>
            <button type="submit" className="btn-primary rounded-2xl px-6">
              {visible.length === 1 ? 'See 1 trip' : `See ${visible.length} trips`}
            </button>
          </form>
        </div>
      </section>

      <div ref={results} className="feed-frame scroll-mt-20">
        <h1 className="sr-only md:hidden">{title}</h1>
        <div className="flex shrink-0 items-center gap-2 px-3 py-2 md:mt-6 md:px-0">
          <FilterPanel filters={filters} months={months} resultCount={visible.length} onChange={change} />
          <div className="no-scrollbar -mr-3 flex gap-2 overflow-x-auto p-0.5 pr-3 md:mr-0">
            {moodButtons.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                aria-pressed={filters.mood === id}
                onClick={() => change({ mood: id })}
                className={`h-11 shrink-0 rounded-full px-4 text-sm font-semibold transition-colors ${
                  filters.mood === id ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
            <h2 className="text-2xl font-bold">
              {trips.length === 0 ? 'No trips here yet' : 'No trips match your filters'}
            </h2>
            <p className="mt-2 max-w-sm text-gray-600">Post the trip you want and let people ask to join you.</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {trips.length > 0 && (
                <button type="button" className="btn-quiet" onClick={() => change(NO_FILTERS)}>Clear filters</button>
              )}
              <Link href="/create-trip" className="btn-primary">Post a trip</Link>
            </div>
          </div>
        ) : (
          <ul
            ref={list}
            aria-label="Trips"
            className="no-scrollbar min-h-0 flex-1 snap-y snap-mandatory overflow-y-auto overscroll-contain md:mt-6 md:grid md:snap-none md:grid-cols-2 md:gap-x-6 md:gap-y-10 md:overflow-visible xl:grid-cols-3"
          >
            {visible.map(({ trip, score, ended }) => (
              <li key={trip.id} className="h-full snap-start snap-always px-3 pb-3 md:p-0">
                <TripCard
                  trip={trip}
                  viewer={viewer}
                  score={score}
                  ended={ended}
                  status={statuses[trip.id] ?? null}
                  unread={kind === 'duo' ? unread[trip.user_id] ?? 0 : 0}
                  sending={sending === trip.id}
                  onRequest={handleRequest}
                  onNext={goToNext}
                />
              </li>
            ))}
            <li className="h-full snap-start px-3 pb-3 md:hidden">
              <div className="flex h-full flex-col items-center justify-center rounded-[1.75rem] bg-gray-50 px-8 text-center">
                <h2 className="text-3xl font-bold">That&apos;s every trip for now</h2>
                <p className="mt-2 text-gray-600">Post your own and let people ask to join you.</p>
                <Link href="/create-trip" className="btn-primary mt-6">Post a trip</Link>
                <button type="button" className="mt-3 p-2 font-semibold text-gray-700" onClick={() => list.current?.scrollTo({ top: 0, behavior: 'smooth' })}>
                  Back to the first trip
                </button>
              </div>
            </li>
          </ul>
        )}
      </div>

      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center px-4">
        {notice && <p className="rounded-full bg-gray-900 px-5 py-3 font-medium text-white shadow-lg">{notice}</p>}
      </div>
    </div>
  )
}
