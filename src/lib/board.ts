import 'server-only'
import { createClient } from '@/lib/supabase/server'
import { requireUserId } from '@/lib/auth'
import { PERSON_COLUMNS, TRIP_COLUMNS, type RequestStatus, type Trip, type Viewer } from '@/lib/trips'

/** Everything the trip board needs, requested in parallel. */
export async function loadBoard(kind: 'duo' | 'group') {
  const userId = await requireUserId()
  const supabase = await createClient()

  const [viewer, trips, requests, messages] = await Promise.all([
    supabase.from('users').select(`${PERSON_COLUMNS}, budget_range`).eq('id', userId).maybeSingle(),
    supabase
      .from('trips')
      .select(`${TRIP_COLUMNS}, users(${PERSON_COLUMNS}), duo_trip_requests(user_id)`)
      .eq('trip_type', kind)
      .neq('user_id', userId)
      .eq('duo_trip_requests.status', 'accepted')
      .order('created_at', { ascending: false }),
    supabase.from('duo_trip_requests').select('trip_id, status').eq('user_id', userId),
    kind === 'duo'
      ? supabase.from('messages').select('sender_id').eq('receiver_id', userId).eq('is_read', false)
      : null,
  ])

  if (viewer.error) throw new Error(viewer.error.message)
  if (trips.error) throw new Error(trips.error.message)

  const statuses: Record<string, RequestStatus> = {}
  for (const r of requests.data ?? []) statuses[r.trip_id] = r.status

  const unread: Record<string, number> = {}
  for (const m of messages?.data ?? []) unread[m.sender_id] = (unread[m.sender_id] ?? 0) + 1

  return {
    viewer: viewer.data as Viewer | null,
    trips: trips.data as unknown as Trip[],
    today: new Date().toISOString().slice(0, 10),
    initialStatuses: statuses,
    initialUnread: unread,
  }
}
