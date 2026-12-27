import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { TripForm } from '@/components/trips/TripForm'
import { createClient } from '@/lib/supabase/server'
import { loadOwnTrip } from '@/lib/my-trips'

export default async function EditTripPage({ params }: PageProps<'/my-trips/[tripId]/edit'>) {
  const { tripId } = await params
  const own = await loadOwnTrip(tripId)
  if (!own) redirect('/my-trips')

  const supabase = await createClient()
  const { count } = await supabase
    .from(own.isLegacy ? 'trip_requests' : 'duo_trip_requests')
    .select('id', { count: 'exact', head: true })
    .eq('trip_id', tripId)
    .eq('status', 'accepted')

  return (
    <div className="mx-auto max-w-5xl py-6">
      <Link href={`/my-trips/${tripId}`} className="inline-flex items-center gap-2 py-2 font-medium text-gray-600 hover:text-gray-900">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Back to trip
      </Link>
      <h1 className="mb-8 mt-2 text-4xl font-bold">Edit trip</h1>
      <TripForm tripId={tripId} initial={own.trip} acceptedCount={count ?? 0} isLegacy={own.isLegacy} />
    </div>
  )
}
