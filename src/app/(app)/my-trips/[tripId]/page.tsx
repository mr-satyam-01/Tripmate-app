import Link from 'next/link'
import { TripRequests, type JoinRequest } from '@/components/trips/TripRequests'
import { createClient } from '@/lib/supabase/server'
import { loadOwnTrip } from '@/lib/my-trips'

export default async function TripRequestsPage({ params }: PageProps<'/my-trips/[tripId]'>) {
  const { tripId } = await params
  const own = await loadOwnTrip(tripId)

  if (!own) {
    return (
      <div className="py-24 text-center">
        <h1 className="text-3xl font-bold">Trip not found</h1>
        <p className="mt-2 text-gray-600">It may have been deleted, or it belongs to someone else.</p>
        <Link href="/my-trips" className="btn-primary mt-6">Go to my trips</Link>
      </div>
    )
  }

  const supabase = await createClient()
  const { data: requests } = await supabase
    .from(own.isLegacy ? 'trip_requests' : 'duo_trip_requests')
    .select('id, user_id, status, users(name, age, gender, bio, profile_image_url)')
    .eq('trip_id', tripId)
    .order('created_at', { ascending: false })

  return <TripRequests trip={own.trip} initialRequests={(requests ?? []) as unknown as JoinRequest[]} />
}
