'use client'

import { useState } from 'react'
import { sendConnectionRequest } from '@/app/actions/connections'
import { Avatar } from '@/components/ui/Avatar'
import { cleanInterests, listInterests } from '@/lib/interests'
import type { Person } from '@/lib/trips'

export type Local = Pick<Person, 'id' | 'name' | 'bio' | 'interests' | 'profile_image_url'> & { shared: string[] }

export function LocalFriends({ people }: { people: Local[] }) {
  const [state, setState] = useState<Record<string, 'sending' | 'sent' | 'failed'>>({})

  const connect = async (id: string) => {
    setState((prev) => ({ ...prev, [id]: 'sending' }))
    const res = await sendConnectionRequest(id).catch(() => ({ error: 'network' }))
    setState((prev) => ({ ...prev, [id]: 'success' in res ? 'sent' : 'failed' }))
  }

  return (
    <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {people.map((person) => {
        const status = state[person.id]
        return (
          <li key={person.id} className="flex flex-col rounded-[1.75rem] bg-gray-50 p-5">
            <div className="flex items-center gap-4">
              <Avatar name={person.name} src={person.profile_image_url} size={64} />
              <h2 className="line-clamp-2 text-xl font-bold">{person.name || 'Traveller'}</h2>
            </div>
            {person.bio && <p className="mt-4 line-clamp-2 text-gray-700">{person.bio}</p>}
            {person.shared.length > 0 ? (
              <p className="mt-3 self-start rounded-2xl bg-marigold px-3 py-1 text-sm font-medium">You both like {listInterests(person.shared)}</p>
            ) : !!person.interests?.length && (
              <p className="mt-2 line-clamp-2 text-sm text-gray-500">Likes {listInterests(cleanInterests(person.interests), 4)}</p>
            )}
            <div className="mt-auto pt-5">
              <button
                type="button"
                disabled={status === 'sending' || status === 'sent'}
                onClick={() => connect(person.id)}
                className={`h-12 w-full ${status === 'sent' ? 'btn-quiet' : 'btn-primary'}`}
              >
                {status === 'sending' ? 'Connecting…' : status === 'sent' ? 'Request sent' : 'Connect'}
              </button>
              {status === 'failed' && <p role="alert" className="mt-2 text-sm text-red-700">Request not sent. Try again.</p>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
