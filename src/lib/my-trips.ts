import 'server-only'
import { cache } from 'react'
import { createClient } from '@/lib/supabase/server'
import { requireUserId } from '@/lib/auth'

/** One of the viewer's own trips, from `trips` or the older `group_trips` table. */
export const loadOwnTrip = cache(async (tripId: string) => {
  const userId = await requireUserId()
  const supabase = await createClient()

  const { data: trip } = await supabase.from('trips').select('*').eq('id', tripId).maybeSingle()
  if (trip) return trip.user_id === userId ? { trip, isLegacy: false } : null

  const { data: legacy } = await supabase.from('group_trips').select('*').eq('id', tripId).maybeSingle()
  if (legacy?.creator_id !== userId) return null
  return { trip: { ...legacy, trip_type: 'group' }, isLegacy: true }
})
