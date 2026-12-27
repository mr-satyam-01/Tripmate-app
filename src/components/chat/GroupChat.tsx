'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { createClient } from '@/lib/supabase/client'
import { formatDates } from '@/lib/trips'
import { MessageComposer } from './MessageComposer'

type Sender = { name: string | null; profile_image_url: string | null }
export type GroupMessage = { id: string; sender_id: string; content: string; created_at: string; sender: Sender | null }

type Props = {
  userId: string
  trip: { id: string; destination: string; start_date: string; end_date: string }
  initialMessages: GroupMessage[]
}

export function GroupChat({ userId, trip, initialMessages }: Props) {
  const supabase = useMemo(() => createClient(), [])
  const [messages, setMessages] = useState(initialMessages)
  const end = useRef<HTMLDivElement>(null)
  // People already seen in this chat, so a new message rarely needs a lookup
  const senders = useRef(new Map(initialMessages.map((m) => [m.sender_id, m.sender])))

  const append = (message: GroupMessage) =>
    setMessages((prev) => (prev.some((m) => m.id === message.id) ? prev : [...prev, message]))

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'end' })
  }, [messages])

  // The browser's Back button can restore an older copy of this page, so catch up on arrival
  useEffect(() => {
    let left = false
    supabase
      .from('messages')
      .select('id, sender_id, content, created_at, sender:users!messages_sender_id_fkey(name, profile_image_url)')
      .eq('trip_id', trip.id)
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        if (left || !data) return
        const latest = data as unknown as GroupMessage[]
        latest.forEach((m) => senders.current.set(m.sender_id, m.sender))
        setMessages((prev) => {
          const known = new Set(latest.map((m) => m.id))
          return [...latest, ...prev.filter((m) => !known.has(m.id))]
        })
      })
    return () => { left = true }
  }, [supabase, trip.id])

  useEffect(() => {
    const channel = supabase
      .channel(`group_chat_${trip.id}`)
      .on('postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `trip_id=eq.${trip.id}` },
        async ({ new: row }) => {
          if (row.sender_id !== userId && !senders.current.get(row.sender_id)) {
            const { data } = await supabase.from('users').select('name, profile_image_url').eq('id', row.sender_id).maybeSingle()
            senders.current.set(row.sender_id, data)
          }
          append({ ...(row as GroupMessage), sender: senders.current.get(row.sender_id) ?? null })
        })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [supabase, trip.id, userId])

  const send = async (content: string) => {
    const { data, error } = await supabase
      .from('messages')
      .insert({ trip_id: trip.id, sender_id: userId, content, is_read: false })
      .select('id, sender_id, content, created_at')
      .single()
    if (error) return false
    append({ ...data, sender: null })
    return true
  }

  return (
    <div className="feed-frame mx-auto max-w-4xl bg-white md:mt-6 md:flex md:h-[calc(100dvh-8rem)] md:flex-col md:overflow-hidden md:rounded-[1.75rem] md:border md:border-gray-200">
      <div className="flex items-center gap-2 border-b border-gray-100 p-3">
        <Link href="/group-trips" aria-label="Back to group trips" className="rounded-full p-2 hover:bg-gray-100">
          <ChevronLeft className="h-6 w-6" aria-hidden />
        </Link>
        <div>
          <h1 className="text-lg font-semibold leading-tight">{trip.destination}</h1>
          <p className="text-sm text-gray-500">{formatDates(trip.start_date, trip.end_date)}</p>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        {messages.length === 0 && <p className="m-auto text-gray-500">No messages yet. Say hello to the group.</p>}
        {messages.map((m) => {
          const mine = m.sender_id === userId
          return (
            <div key={m.id} className={`flex max-w-[85%] items-end gap-2 md:max-w-[65%] ${mine ? 'self-end' : 'self-start'}`}>
              {!mine && <Avatar name={m.sender?.name} src={m.sender?.profile_image_url} size={32} />}
              <div className="min-w-0">
                {!mine && <p className="mb-1 pl-1 text-sm font-medium text-gray-600">{m.sender?.name || 'Traveller'}</p>}
                <p className={`whitespace-pre-wrap break-words rounded-3xl px-4 py-2.5 ${mine ? 'rounded-br-lg bg-primary-600 text-white' : 'rounded-bl-lg bg-gray-100'}`}>
                  {m.content}
                </p>
                {/* Local time differs between the server and the reader's phone */}
                <time dateTime={m.created_at} suppressHydrationWarning className={`mt-1 block px-1 text-xs text-gray-500 ${mine ? 'text-right' : ''}`}>
                  {new Date(m.created_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                </time>
              </div>
            </div>
          )
        })}
        <div ref={end} />
      </div>
      <MessageComposer onSend={send} />
    </div>
  )
}
