import 'server-only'
import { cache } from 'react'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

/**
 * The signed-in user's id. The token's signature is checked locally against the
 * project's public key, so this does not cost a round trip to Supabase.
 */
export const requireUserId = cache(async () => {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const userId = data?.claims.sub
  if (!userId) redirect('/login')
  return userId
})
