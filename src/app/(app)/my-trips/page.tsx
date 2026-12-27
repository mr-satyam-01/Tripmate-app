import Link from 'next/link'
import { Scene } from '@/components/ui/Scene'
import { createClient } from '@/lib/supabase/server'
import { requireUserId } from '@/lib/auth'
import { formatDates, moodOf } from '@/lib/trips'

// Returning within 30 seconds is instant. Actions that change this page clear it sooner.
export const unstable_dynamicStaleTime = 30

export default async function MyTripsPage() {
  const userId = await requireUserId()
  const supabase = await createClient()

  const [own, legacy] = await Promise.all([
    supabase
      .from('trips')
      .select('id, destination, start_date, end_date, trip_type, travel_style, created_at, duo_trip_requests(status)')
      .eq('user_id', userId),
    supabase.from('group_trips').select('id, destination, start_date, end_date, created_at').eq('creator_id', userId),
  ])
  if (own.error) throw new Error(own.error.message)

  const trips = [
    ...own.data.map((t) => ({ ...t, waiting: t.duo_trip_requests.filter((r) => r.status === 'pending').length })),
    ...(legacy.data ?? []).map((t) => ({ ...t, trip_type: 'group', travel_style: null, waiting: 0 })),
  ].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))

  return (
    <div className="py-8">
      <h1 className="text-4xl font-bold">My trips</h1>

      {trips.length === 0 ? (
        <div className="py-20 text-center">
          <h2 className="text-2xl font-bold">You haven&apos;t posted a trip yet</h2>
          <p className="mt-2 text-gray-600">Post one and requests to join will show up here.</p>
          <Link href="/create-trip" className="btn-primary mt-6">Post a trip</Link>
        </div>
      ) : (
        <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip) => (
            <li key={trip.id}>
              <Link href={`/my-trips/${trip.id}`} className="block rounded-[1.75rem]">
                <div className="relative">
                  <Scene mood={moodOf(trip.destination, trip.travel_style)} className="aspect-[3/2] rounded-[1.75rem]" />
                  {trip.waiting > 0 && (
                    <p className="absolute left-4 top-4 rounded-full bg-primary-600 px-3 py-1.5 text-sm font-semibold text-white">
                      {trip.waiting === 1 ? '1 new request' : `${trip.waiting} new requests`}
                    </p>
                  )}
                </div>
                <h2 className="mt-4 text-2xl font-bold">{trip.destination}</h2>
                <p className="mt-1 text-gray-600">
                  {trip.trip_type === 'group' ? 'Group' : 'Duo'}, {formatDates(trip.start_date, trip.end_date)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
