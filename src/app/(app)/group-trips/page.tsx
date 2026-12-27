import { requestToJoinTrip } from '@/app/actions/trips'
import { TripBoard } from '@/components/trips/TripBoard'
import { readFilters } from '@/components/trips/filters'
import { requireUserId } from '@/lib/auth'
import { loadBoard } from '@/lib/board'
import type { Viewer } from '@/lib/trips'

// Returning within 30 seconds is instant. Actions that change this page clear it sooner.
export const unstable_dynamicStaleTime = 30

export default async function GroupTripsPage({ searchParams }: PageProps<'/group-trips'>) {
  const [params, userId, { viewer, ...board }] = await Promise.all([searchParams, requireUserId(), loadBoard('group')])

  // Group trips can be browsed before the profile is filled in
  const guest: Viewer = {
    id: userId, name: null, age: null, gender: null, location: null, bio: null,
    interests: null, verified: null, profile_image_url: null, budget_range: null,
  }

  return (
    <TripBoard
      kind="group"
      title="Join a group already going"
      viewer={viewer ?? guest}
      initialFilters={readFilters(params)}
      requestToJoin={requestToJoinTrip}
      {...board}
    />
  )
}
