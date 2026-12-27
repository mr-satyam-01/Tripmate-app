'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { acceptJoinRequest, rejectJoinRequest, removeParticipant } from '@/app/actions/duo-trips'
import { deleteTrip } from '@/app/actions/manage-trips'
import { Avatar } from '@/components/ui/Avatar'
import { Scene } from '@/components/ui/Scene'
import { formatDates, moodOf, type Person, type RequestStatus } from '@/lib/trips'

export type JoinRequest = {
  id: string
  user_id: string
  status: RequestStatus
  users: Pick<Person, 'name' | 'age' | 'gender' | 'bio' | 'profile_image_url'> | null
}

type OwnTrip = {
  id: string
  destination: string
  start_date: string
  end_date: string
  trip_type: string
  travel_style?: string | null
  max_members: number | null
}

type Result = { success?: boolean; error?: string }

export function TripRequests({ trip, initialRequests }: { trip: OwnTrip; initialRequests: JoinRequest[] }) {
  const router = useRouter()
  const [requests, setRequests] = useState(initialRequests)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const isGroup = trip.trip_type === 'group'
  const capacity = isGroup ? trip.max_members ?? 2 : 2
  const accepted = requests.filter((r) => r.status === 'accepted').length
  const isFull = accepted >= capacity - 1

  const run = async (key: string, failure: string, action: () => Promise<Result>, done: () => void) => {
    setBusy(key)
    setError(null)
    try {
      const res = await action()
      if (res.success) done()
      else setError(`${failure} ${res.error ?? 'Try again.'}`)
    } catch {
      setError(`${failure} Check your connection and try again.`)
    } finally {
      setBusy(null)
    }
  }
  const mark = (id: string, status: RequestStatus) =>
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)))

  const accept = (r: JoinRequest) =>
    run(r.id, 'Request not accepted.', () => acceptJoinRequest(r.id, trip.id, r.user_id, isGroup, capacity), () =>
      setRequests((prev) => {
        // Filling the last spot turns down everyone still waiting
        const fills = accepted + 1 >= capacity - 1
        return prev.map((x) =>
          x.id === r.id ? { ...x, status: 'accepted' } : fills && x.status === 'pending' ? { ...x, status: 'rejected' } : x)
      }))
  const decline = (r: JoinRequest) =>
    run(r.id, 'Request not declined.', () => rejectJoinRequest(r.id, isGroup), () => mark(r.id, 'rejected'))
  const remove = (r: JoinRequest) => {
    if (!confirm(`Remove ${r.users?.name ?? 'this person'} from the trip?`)) return
    return run(r.id, 'Person not removed.', () => removeParticipant(r.id, trip.id, r.user_id, isGroup), () => mark(r.id, 'rejected'))
  }
  const removeTrip = () => {
    if (!confirm('Delete this trip? This cannot be undone.')) return
    return run('trip', 'Trip not deleted.', () => deleteTrip(trip.id, isGroup), () => router.push('/my-trips'))
  }

  const small = 'h-11 px-5 py-0 text-sm'

  return (
    <div className="mx-auto max-w-4xl py-6">
      <Link href="/my-trips" className="inline-flex items-center gap-2 py-2 font-medium text-gray-600 hover:text-gray-900">
        <ArrowLeft className="h-4 w-4" aria-hidden /> My trips
      </Link>
      <Scene wide mood={moodOf(trip.destination, trip.travel_style)} className="mt-3 h-44 rounded-[1.75rem] sm:h-56" />

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold">{trip.destination}</h1>
          <p className="mt-1 text-gray-600">{formatDates(trip.start_date, trip.end_date)}</p>
          <p className="mt-1 font-medium">{isFull ? 'Your trip is full' : `${accepted + 1} of ${capacity} people going`}</p>
        </div>
        <div className="flex gap-3">
          <Link href={`/my-trips/${trip.id}/edit`} className={`btn-quiet ${small}`}>Edit trip</Link>
          <button type="button" onClick={removeTrip} disabled={busy === 'trip'} className={`btn-quiet ${small} text-red-700`}>
            {busy === 'trip' ? 'Deleting…' : 'Delete trip'}
          </button>
        </div>
      </div>

      {error && <p role="alert" className="mt-6 rounded-2xl bg-red-50 px-4 py-3 font-medium text-red-700">{error}</p>}

      <h2 className="mt-10 text-2xl font-bold">Requests to join</h2>
      {requests.length === 0 ? (
        <p className="mt-3 text-gray-600">Nobody has asked yet. Requests will show up here.</p>
      ) : (
        <ul className="mt-2 divide-y divide-gray-100">
          {requests.map((r) => (
            <li key={r.id} className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 gap-4">
                <Avatar name={r.users?.name} src={r.users?.profile_image_url} size={56} />
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold">{r.users?.name || 'Traveller'}{r.users?.age ? `, ${r.users.age}` : ''}</h3>
                  {r.users?.gender && r.users.gender !== 'Prefer not to say' && <p className="text-sm text-gray-500">{r.users.gender}</p>}
                  <p className="mt-1 line-clamp-2 text-gray-600">{r.users?.bio || 'No bio yet.'}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                {r.status === 'pending' && !isFull && (
                  <>
                    <button type="button" disabled={busy === r.id} onClick={() => decline(r)} className={`btn-quiet ${small} flex-1`}>Decline</button>
                    <button type="button" disabled={busy === r.id} onClick={() => accept(r)} className={`btn-primary ${small} flex-1`}>Accept</button>
                  </>
                )}
                {r.status === 'accepted' && (
                  <>
                    <button type="button" disabled={busy === r.id} onClick={() => remove(r)} className={`btn-quiet ${small}`}>Remove</button>
                    <Link href={isGroup ? `/chat/group/${trip.id}` : '/chat'} className={`btn-primary ${small}`}>Chat</Link>
                  </>
                )}
                {(r.status === 'rejected' || (r.status === 'pending' && isFull)) && (
                  <span className="text-sm font-medium text-gray-500">{r.status === 'rejected' ? 'Declined' : 'Trip filled up'}</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
