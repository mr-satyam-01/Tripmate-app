import { createClient } from '@/lib/supabase/server'
import { requireUserId } from '@/lib/auth'
import { Avatar } from '@/components/ui/Avatar'
import { UserMenuButton } from './UserMenuButton'

export async function UserMenu() {
  const userId = await requireUserId()
  const supabase = await createClient()
  const { data } = await supabase.from('users').select('name, profile_image_url').eq('id', userId).maybeSingle()

  return (
    <UserMenuButton>
      <Avatar name={data?.name} src={data?.profile_image_url} size={40} />
    </UserMenuButton>
  )
}
