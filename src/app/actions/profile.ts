'use server'

import { revalidatePath } from 'next/cache'
import { MAX_INTERESTS, cleanInterests } from '@/lib/interests'
import { createClient } from '@/lib/supabase/server'

export type ProfileInput = {
  name?: string
  age: number
  location: string
  bio: string
  interests: string[]
  budget_range: string
  travel_style?: string
  looking_for?: string
  gender?: string
  profile_image_url?: string
}

const FIELDS = [
  'name', 'age', 'location', 'bio', 'interests', 'budget_range',
  'travel_style', 'looking_for', 'gender', 'profile_image_url',
] as const

export async function saveProfile(input: ProfileInput) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const interests = cleanInterests(input.interests)
  if (interests.length > MAX_INTERESTS) return { error: `Pick ${MAX_INTERESTS} interests at most.` }

  // Only known profile fields are written, whatever the browser sends
  const profile = Object.fromEntries(
    FIELDS.filter((field) => input[field] !== undefined).map((field) => [field, input[field]]),
  )
  profile.interests = interests
  // Onboarding sends no name, so it can only update the row created at sign-up
  const { error } = profile.name === undefined
    ? await supabase.from('users').update(profile).eq('id', user.id)
    : await supabase.from('users').upsert({ id: user.id, ...profile })

  if (error) {
    console.error('Error saving profile:', error)
    return { error: error.message }
  }

  revalidatePath('/', 'layout')
  return { success: true }
}
