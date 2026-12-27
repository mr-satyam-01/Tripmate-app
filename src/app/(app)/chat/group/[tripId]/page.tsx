import { redirect } from 'next/navigation'
import { GroupChat, type GroupMessage } from '@/components/chat/GroupChat'
import { createClient } from '@/lib/supabase/server'
import { requireUserId } from '@/lib/auth'

export default async function GroupChatPage({ params }: PageProps<'/chat/group/[tripId]'>) {
  const [{ tripId }, userId] = await Promise.all([params, requireUserId()])
  const supabase = await createClient()
  const details = 'id, destination, start_date, end_date'

  const [current, legacy, messages] = await Promise.all([
    supabase.from('trips').select(`${details}, user_id`).eq('id', tripId).maybeSingle(),
    supabase.from('group_trips').select(`${details}, creator_id`).eq('id', tripId).maybeSingle(),
    supabase
      .from('messages')
      .select('id, sender_id, content, created_at, sender:users!messages_sender_id_fkey(name, profile_image_url)')
      .eq('trip_id', tripId)
      .order('created_at', { ascending: true }),
  ])

  const trip = current.data ?? legacy.data
  if (!trip) redirect('/group-trips')

  // Only the host and accepted travellers can open the chat
  const hostId = current.data?.user_id ?? legacy.data?.creator_id
  if (hostId !== userId) {
    const { data: accepted } = await supabase
      .from(current.data ? 'duo_trip_requests' : 'trip_requests')
      .select('id')
      .eq('trip_id', tripId)
      .eq('user_id', userId)
      .eq('status', 'accepted')
      .limit(1)
    if (!accepted?.length) redirect('/group-trips')
  }

  return <GroupChat userId={userId} trip={trip} initialMessages={(messages.data ?? []) as unknown as GroupMessage[]} />
}
