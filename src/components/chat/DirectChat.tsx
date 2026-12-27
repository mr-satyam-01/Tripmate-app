'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { createClient } from '@/lib/supabase/client'
import { MessageComposer } from './MessageComposer'

export type Conversation = {
  connectionId: string
  user: { id: string; name: string | null; profile_image_url: string | null }
  status: string
  unreadCount: number
  lastMessage: string | null
}

type Message = { id: string; sender_id: string; receiver_id: string; content: string; is_read: boolean; trip_id: string | null }

export function DirectChat({ userId, initialConversations }: { userId: string; initialConversations: Conversation[] }) {
  const supabase = useMemo(() => createClient(), [])
  const [conversations, setConversations] = useState(initialConversations)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const end = useRef<HTMLDivElement>(null)
  const activePerson = useRef<string | null>(null)

  const active = conversations.find((c) => c.connectionId === activeId)
  const personId = active?.user.id

  const patch = (person: string, change: (c: Conversation) => Partial<Conversation>) =>
    setConversations((prev) => prev.map((c) => (c.user.id === person ? { ...c, ...change(c) } : c)))
  const append = (message: Message) =>
    setMessages((prev) => (prev.some((m) => m.id === message.id) ? prev : [...prev, message]))

  const open = (c: Conversation | null) => {
    if (c?.connectionId === activeId) return
    activePerson.current = c?.user.id ?? null
    setMessages([])
    setActiveId(c?.connectionId ?? null)
  }

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' })
  }, [messages])

  useEffect(() => {
    const onInsert = ({ new: row }: { new: Record<string, unknown> }) => {
      const message = row as Message
      if (message.trip_id) return
      const mine = message.sender_id === userId
      if (!mine && message.receiver_id !== userId) return
      const person = mine ? message.receiver_id : message.sender_id
      const isOpen = activePerson.current === person

      if (isOpen) {
        append(message)
        if (!mine) supabase.from('messages').update({ is_read: true }).eq('id', message.id).then()
      }
      patch(person, (c) => ({
        lastMessage: message.content,
        unreadCount: !mine && !isOpen ? c.unreadCount + 1 : c.unreadCount,
      }))
    }
    const channel = supabase
      .channel('messages_realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, onInsert)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [supabase, userId])

  useEffect(() => {
    if (!personId) return
    let stale = false
    async function load() {
      const { data } = await supabase
        .from('messages')
        .select('id, sender_id, receiver_id, content, is_read, trip_id')
        .or(`and(sender_id.eq.${userId},receiver_id.eq.${personId}),and(sender_id.eq.${personId},receiver_id.eq.${userId})`)
        .order('created_at', { ascending: true })
      if (stale || !data) return
      setMessages(data)

      const unread = data.filter((m) => m.receiver_id === userId && !m.is_read).map((m) => m.id)
      if (!unread.length) return
      await supabase.from('messages').update({ is_read: true }).in('id', unread)
      patch(personId!, () => ({ unreadCount: 0 }))
    }
    load()
    return () => { stale = true }
  }, [supabase, userId, personId])

  const send = async (content: string) => {
    if (!personId) return false
    const { data, error } = await supabase
      .from('messages')
      .insert({ sender_id: userId, receiver_id: personId, content, is_read: false })
      .select('id, sender_id, receiver_id, content, is_read, trip_id')
      .single()
    if (error) return false
    if (activePerson.current === personId) append(data)
    patch(personId, () => ({ lastMessage: content }))
    return true
  }

  return (
    <div className="feed-frame bg-white md:mt-6 md:flex md:h-[calc(100dvh-8rem)] md:overflow-hidden md:rounded-[1.75rem] md:border md:border-gray-200">
      <div className={`min-h-0 flex-1 flex-col md:flex md:max-w-xs md:border-r md:border-gray-200 ${active ? 'hidden' : 'flex'}`}>
        <h1 className="px-5 pb-3 pt-5 text-3xl font-bold">Chats</h1>
        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 && (
            <p className="px-5 py-3 text-gray-600">When a host accepts your request, your chat with them starts here.</p>
          )}
          {conversations.map((c) => (
            <button
              key={c.connectionId}
              type="button"
              onClick={() => open(c)}
              className={`flex w-full items-center gap-3 px-5 py-3 text-left ${c.connectionId === activeId ? 'bg-gray-100' : 'hover:bg-gray-50'}`}
            >
              <Avatar name={c.user.name} src={c.user.profile_image_url} size={48} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{c.user.name || 'Traveller'}</span>
                <span className={`block truncate text-sm ${c.unreadCount ? 'font-semibold text-gray-900' : 'text-gray-500'}`}>
                  {c.lastMessage ?? (c.status === 'accepted' ? 'Say hello' : 'Request pending')}
                </span>
              </span>
              {c.unreadCount > 0 && (
                <span className="rounded-full bg-primary-600 px-2 py-0.5 text-sm font-semibold text-white" aria-label={`${c.unreadCount} unread`}>
                  {c.unreadCount}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className={`min-h-0 min-w-0 flex-1 flex-col md:flex ${active ? 'flex' : 'hidden'}`}>
        {active ? (
          <>
            <div className="flex items-center gap-3 border-b border-gray-100 p-3">
              <button type="button" aria-label="All chats" onClick={() => open(null)} className="rounded-full p-2 md:hidden">
                <ChevronLeft className="h-6 w-6" aria-hidden />
              </button>
              <Avatar name={active.user.name} src={active.user.profile_image_url} size={40} />
              <h2 className="text-lg font-semibold">{active.user.name || 'Traveller'}</h2>
            </div>
            <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-4">
              {messages.map((m) => (
                <p
                  key={m.id}
                  className={`max-w-[80%] whitespace-pre-wrap break-words rounded-3xl px-4 py-2.5 md:max-w-[65%] ${
                    m.sender_id === userId ? 'self-end rounded-br-lg bg-primary-600 text-white' : 'self-start rounded-bl-lg bg-gray-100'
                  }`}
                >
                  {m.content}
                </p>
              ))}
              <div ref={end} />
            </div>
            <MessageComposer key={active.connectionId} onSend={send} />
          </>
        ) : (
          <p className="m-auto text-gray-500">Pick a chat to start talking</p>
        )}
      </div>
    </div>
  )
}
