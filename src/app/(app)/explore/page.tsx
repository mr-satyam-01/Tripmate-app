import Link from 'next/link'
import { requestToJoinDuoTrip } from '@/app/actions/duo-trips'
import { TripBoard } from '@/components/trips/TripBoard'
import { readFilters } from '@/components/trips/filters'
import { loadBoard } from '@/lib/board'

// Returning within 30 seconds is instant. Actions that change this page clear it sooner.
export const unstable_dynamicStaleTime = 30

export default async function ExplorePage({ searchParams }: PageProps<'/explore'>) {
  const [params, { viewer, ...board }] = await Promise.all([searchParams, loadBoard('duo')])

  if (!viewer?.name || !viewer.age || !viewer.location || !viewer.interests?.length) {
    return (
      <div className="mx-auto max-w-md py-24 text-center">
        <h1 className="text-3xl font-bold">Finish your profile to see trips</h1>
        <p className="mt-3 text-gray-600">Your age, city and interests are how we find people you&apos;ll get along with.</p>
        <Link href="/profile/edit" className="btn-primary mt-6">Complete profile</Link>
      </div>
    )
  }

  return (
    <TripBoard
      kind="duo"
      title="Find someone to go with"
      viewer={viewer}
      initialFilters={readFilters(params)}
      requestToJoin={requestToJoinDuoTrip}
      {...board}
    />
  )
}
