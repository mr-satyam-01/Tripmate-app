import { DirectChat, type Conversation } from '@/components/chat/DirectChat'
import { createClient } from '@/lib/supabase/server'
import { requireUserId } from '@/lib/auth'

export default async function ChatPage() {
  const userId = await requireUserId()
  const supabase = await createClient()
  const person = 'id, name, profile_image_url'

  const [connections, messages] = await Promise.all([
    supabase
      .from('connections')
      .select(`id, status, sender:users!sender_id(${person}), receiver:users!receiver_id(${person})`)
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`),
    supabase
      .from('messages')
      .select('sender_id, receiver_id, content, is_read')
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .is('trip_id', null)
      .order('created_at', { ascending: false }),
  ])

  type Row = { id: string; status: string; sender: Conversation['user'] | null; receiver: Conversation['user'] | null }
  const conversations = ((connections.data ?? []) as unknown as Row[]).flatMap((c): Conversation[] => {
    const user = c.sender?.id === userId ? c.receiver : c.sender
    if (!user) return []
    const thread = (messages.data ?? []).filter((m) => m.sender_id === user.id || m.receiver_id === user.id)
    return [{
      connectionId: c.id,
      user,
      status: c.status,
      unreadCount: thread.filter((m) => m.receiver_id === userId && !m.is_read).length,
      lastMessage: thread[0]?.content ?? null,
    }]
  })

  return <DirectChat userId={userId} initialConversations={conversations} />
}
