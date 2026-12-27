import { ProfileForm } from '@/components/people/ProfileForm'
import { createClient } from '@/lib/supabase/server'
import { requireUserId } from '@/lib/auth'

export default async function EditProfilePage() {
  const userId = await requireUserId()
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('users')
    .select('name, age, location, bio, interests, budget_range, travel_style, looking_for, gender, profile_image_url')
    .eq('id', userId)
    .maybeSingle()
  // Never show an empty form over a profile that failed to load
  if (error) throw new Error(error.message)

  return (
    <div className="mx-auto max-w-2xl py-8">
      <h1 className="mb-8 text-4xl font-bold">Edit profile</h1>
      <ProfileForm initial={data ?? undefined} />
    </div>
  )
}
