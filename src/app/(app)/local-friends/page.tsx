import Link from 'next/link'
import { LocalFriends, type Local } from '@/components/people/LocalFriends'
import { createClient } from '@/lib/supabase/server'
import { requireUserId } from '@/lib/auth'
import { commonInterests } from '@/lib/interests'

// Returning within 30 seconds is instant. Actions that change this page clear it sooner.
export const unstable_dynamicStaleTime = 30

export default async function LocalFriendsPage() {
  const userId = await requireUserId()
  const supabase = await createClient()

  const [me, sent] = await Promise.all([
    supabase.from('users').select('location, interests').eq('id', userId).maybeSingle(),
    supabase.from('connections').select('receiver_id').eq('sender_id', userId),
  ])
  const city = me.data?.location

  let people: Local[] = []
  if (city) {
    const { data } = await supabase
      .from('users')
      .select('id, name, bio, interests, profile_image_url')
      .eq('location', city)
      .neq('id', userId)
    const asked = new Set(sent.data?.map((c) => c.receiver_id))
    // Most interests in common first
    people = (data ?? [])
      .filter((p) => !asked.has(p.id))
      .map((p) => ({ ...p, shared: commonInterests(me.data?.interests, p.interests) }))
      .sort((a, b) => b.shared.length - a.shared.length)
  }

  return (
    <div className="py-8">
      <h1 className="text-4xl font-bold">{city ? `People in ${city}` : 'Local friends'}</h1>
      {people.length > 0 ? (
        <LocalFriends people={people} />
      ) : (
        <div className="py-20 text-center">
          <h2 className="text-2xl font-bold">{city ? 'Nobody new nearby right now' : 'Add your city to meet people nearby'}</h2>
          <p className="mx-auto mt-2 max-w-sm text-gray-600">
            {city ? 'New people join all the time. You can also find company on a trip.' : 'We match you with people who have the same city on their profile.'}
          </p>
          <Link href={city ? '/explore' : '/profile/edit'} className="btn-primary mt-6">{city ? 'Explore trips' : 'Add your city'}</Link>
        </div>
      )}
    </div>
  )
}
