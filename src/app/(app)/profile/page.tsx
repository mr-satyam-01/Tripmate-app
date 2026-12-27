import Link from 'next/link'
import { BadgeCheck } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { Scene } from '@/components/ui/Scene'
import { createClient } from '@/lib/supabase/server'
import { requireUserId } from '@/lib/auth'
import { cleanInterests } from '@/lib/interests'
import { PERSON_COLUMNS, budgetLabel } from '@/lib/trips'

// Returning within 30 seconds is instant. Actions that change this page clear it sooner.
export const unstable_dynamicStaleTime = 30

export default async function ProfilePage() {
  const userId = await requireUserId()
  const supabase = await createClient()
  const { data: profile } = await supabase
    .from('users')
    .select(`${PERSON_COLUMNS}, budget_range, travel_style, looking_for`)
    .eq('id', userId)
    .maybeSingle()

  if (!profile) {
    return (
      <div className="py-24 text-center">
        <h1 className="text-3xl font-bold">Your profile is empty</h1>
        <p className="mt-2 text-gray-600">Fill it in so hosts know who is asking to join.</p>
        <Link href="/profile/edit" className="btn-primary mt-6">Complete profile</Link>
      </div>
    )
  }

  const preferences = [
    ['Budget', budgetLabel(profile.budget_range)],
    ['Travel style', profile.travel_style],
    ['Looking for', profile.looking_for],
  ]

  return (
    <div className="mx-auto max-w-3xl py-6">
      <Scene wide mood="mountains" className="h-44 rounded-[1.75rem] sm:h-56" />
      <div className="relative -mt-14 flex items-end justify-between px-5 sm:px-8">
        <Avatar name={profile.name} src={profile.profile_image_url} size={112} className="ring-4 ring-white" />
        <Link href="/profile/edit" className="btn-quiet h-11 py-0 text-sm">Edit profile</Link>
      </div>

      <div className="px-1 sm:px-8">
        <h1 className="mt-4 flex items-center gap-2 text-4xl font-bold">
          {profile.name || 'Traveller'}{profile.age ? `, ${profile.age}` : ''}
          {profile.verified && <BadgeCheck className="h-7 w-7 fill-primary-600 text-white" aria-label="Verified" />}
        </h1>
        <p className="mt-1 text-gray-600">
          {profile.location ? `From ${profile.location}` : 'No city added yet'}
          {profile.gender && profile.gender !== 'Prefer not to say' ? `, ${profile.gender.toLowerCase()}` : ''}
        </p>
        <p className="mt-6 max-w-prose whitespace-pre-line text-lg leading-relaxed text-gray-800">
          {profile.bio || 'You haven’t written a bio yet.'}
        </p>

        <h2 className="mt-10 text-2xl font-bold">Interests</h2>
        {profile.interests?.length ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {cleanInterests(profile.interests).map((interest) => (
              <li key={interest} className="rounded-full bg-gray-100 px-4 py-2 font-medium text-gray-800">{interest}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-gray-600">None added yet.</p>
        )}

        <h2 className="mt-10 text-2xl font-bold">How you travel</h2>
        <dl className="mt-3 grid gap-4 sm:grid-cols-3">
          {preferences.map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-gray-500">{label}</dt>
              <dd className="font-semibold first-letter:uppercase">{value || 'Not set'}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
