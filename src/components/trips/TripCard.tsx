'use client'

import Link from 'next/link'
import { ArrowDown, BadgeCheck, MessageCircle } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { Scene } from '@/components/ui/Scene'
import { listInterests } from '@/lib/interests'
import {
  budgetLabel, formatDates, isEligible, moodOf, nights, sharedInterests,
  type RequestStatus, type Trip, type Viewer,
} from '@/lib/trips'

type Props = {
  trip: Trip
  viewer: Viewer
  score: number
  status: RequestStatus | null
  unread: number
  ended: boolean
  sending: boolean
  onRequest: (trip: Trip) => void
  onNext: (button: HTMLElement) => void
}

/** Full screen in the phone feed, a regular grid card from tablet up. */
export function TripCard({ trip, viewer, score, status, unread, ended, sending, onRequest, onNext }: Props) {
  const host = trip.users
  const shared = sharedInterests(trip, viewer)
  const capacity = trip.trip_type === 'duo' ? 2 : trip.max_members ?? 10
  const spotsLeft = Math.max(0, capacity - 1 - trip.duo_trip_requests.length)
  const chatHref = trip.trip_type === 'group' ? `/chat/group/${trip.id}` : '/chat'

  const blocked =
    status === 'pending' ? 'Request sent'
    : ended ? 'Trip has ended'
    : spotsLeft === 0 ? 'Trip is full'
    : !isEligible(trip, viewer.gender) ? (trip.gender_preference === 'female_only' ? 'Women only' : 'Men only')
    : null

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-gray-50 md:overflow-visible md:bg-transparent">
      <div className="relative min-h-0 flex-1 md:aspect-[4/3] md:flex-none">
        <Scene mood={moodOf(trip.destination, trip.travel_style)} className="absolute inset-0 md:rounded-[1.75rem]" />
        <p className="absolute left-4 top-4 rounded-full bg-white px-3 py-1.5 text-sm font-semibold">
          {score}% match
        </p>
        {trip.gender_preference && trip.gender_preference !== 'any' && (
          <p className="absolute right-4 top-4 rounded-full bg-gray-900 px-3 py-1.5 text-sm font-semibold text-white">
            {trip.gender_preference === 'female_only' ? 'Women only' : 'Men only'}
          </p>
        )}
      </div>

      <div className="flex shrink-0 flex-col p-5 max-md:[@media(max-height:700px)]:p-4 md:flex-1 md:px-1 md:pb-0 md:pt-4">
        <h3 className="line-clamp-2 text-3xl font-bold leading-tight md:text-2xl">{trip.destination}</h3>
        <p className="mt-1 font-medium text-gray-600">
          {formatDates(trip.start_date, trip.end_date)}, {nights(trip.start_date, trip.end_date).toLowerCase()}
        </p>

        <div className="mt-4 flex items-center gap-3">
          <Avatar name={host?.name} src={host?.profile_image_url} size={44} />
          <div className="min-w-0">
            <p className="flex items-center gap-1 font-semibold">
              <span className="truncate">{host?.name || 'Traveller'}{host?.age ? `, ${host.age}` : ''}</span>
              {host?.verified && <BadgeCheck className="h-5 w-5 shrink-0 fill-primary-600 text-white" aria-label="Verified" />}
            </p>
            {host?.location && <p className="truncate text-sm text-gray-500">From {host.location}</p>}
          </div>
        </div>

        {trip.description && <p className="mt-3 line-clamp-3 text-gray-700 max-md:[@media(max-height:700px)]:line-clamp-1">{trip.description}</p>}

        <ul className="mt-3 flex flex-wrap max-md:[@media(max-height:700px)]:max-h-7 max-md:[@media(max-height:700px)]:overflow-hidden gap-2 text-sm font-medium">
          {shared.length > 0 && (
            <li className="rounded-full bg-marigold px-3 py-1 text-gray-900">You both like {listInterests(shared)}</li>
          )}
          {trip.budget && <li className="rounded-full bg-gray-100 px-3 py-1 text-gray-700">{budgetLabel(trip.budget)}</li>}
          {spotsLeft > 0 && !ended && (
            <li className="rounded-full bg-gray-100 px-3 py-1 text-gray-700">
              {spotsLeft === 1 ? '1 spot left' : `${spotsLeft} spots left`}
            </li>
          )}
        </ul>

        <div className="mt-4 flex gap-3 md:mt-auto md:pt-4">
          <button
            type="button"
            aria-label="Next trip"
            onClick={(e) => onNext(e.currentTarget)}
            className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-700 active:bg-gray-100 md:hidden"
          >
            <ArrowDown className="h-5 w-5" aria-hidden />
          </button>
          {status === 'accepted' ? (
            <Link href={chatHref} className="btn-primary h-13 flex-1 md:h-12">
              <MessageCircle className="h-5 w-5" aria-hidden />
              Open chat{unread > 0 && ` (${unread} new)`}
            </Link>
          ) : (
            <button
              type="button"
              disabled={blocked !== null || sending}
              onClick={() => onRequest(trip)}
              className={`h-13 flex-1 md:h-12 ${blocked ? 'btn-quiet' : 'btn-primary'}`}
            >
              {blocked ?? (sending ? 'Sending request…' : 'Request to join')}
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
