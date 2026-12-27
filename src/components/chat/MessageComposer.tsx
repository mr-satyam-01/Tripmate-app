'use client'

import { useState } from 'react'
import { Send } from 'lucide-react'

/** `onSend` resolves to false when the message did not go through, and the text is put back. */
export function MessageComposer({ onSend }: { onSend: (text: string) => Promise<boolean> }) {
  const [text, setText] = useState('')
  const [failed, setFailed] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const message = text.trim()
    if (!message) return
    setText('')
    setFailed(false)
    if (!(await onSend(message).catch(() => false))) {
      setText((current) => current || message)
      setFailed(true)
    }
  }

  return (
    <div className="border-t border-gray-100 bg-white p-3">
      {failed && <p role="alert" className="pb-2 pl-2 text-sm font-medium text-red-700">Message not sent. Try again.</p>}
      <form onSubmit={submit} className="flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Message" placeholder="Message" className="field rounded-full" />
        <button type="submit" aria-label="Send" disabled={!text.trim()} className="btn-primary h-12.5 w-12.5 shrink-0 p-0">
          <Send className="h-5 w-5" aria-hidden />
        </button>
      </form>
    </div>
  )
}
