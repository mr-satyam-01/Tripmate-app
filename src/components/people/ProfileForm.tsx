'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { saveProfile } from '@/app/actions/profile'
import { Avatar } from '@/components/ui/Avatar'
import { InterestPicker } from '@/components/ui/InterestPicker'
import { MAX_INTERESTS, cleanInterests } from '@/lib/interests'
import { BUDGETS } from '@/lib/trips'

export type ProfileValues = {
  name: string | null
  age: number | null
  location: string | null
  bio: string | null
  interests: string[] | null
  budget_range: string | null
  travel_style: string | null
  looking_for: string | null
  gender: string | null
  profile_image_url: string | null
}

/** Shrinks a photo to avatar size before upload, so nobody downloads a 5 MB original. */
async function shrink(file: File) {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 512 / Math.min(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const context = canvas.getContext('2d')!
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Could not read this image'))), 'image/jpeg', 0.85))
}

/** `short` is the version shown right after signing up. */
export function ProfileForm({ initial, short = false }: { initial?: ProfileValues; short?: boolean }) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [interests, setInterests] = useState(() => cleanInterests(initial?.interests))
  const [photo, setPhoto] = useState(initial?.profile_image_url ?? '')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!interests.length) return setError('Pick at least one interest so we can match you.')
    if (interests.length > MAX_INTERESTS) return setError(`Pick ${MAX_INTERESTS} interests at most.`)
    const data = new FormData(e.currentTarget)
    const text = (key: string) => String(data.get(key) ?? '')
    setSaving(true)
    setError(null)
    try {
      const res = await saveProfile({
        age: parseInt(text('age')),
        location: text('location').trim(),
        bio: text('bio'),
        interests,
        budget_range: text('budget_range'),
        ...(short ? {} : {
          name: text('name'),
          travel_style: text('travel_style'),
          looking_for: text('looking_for'),
          gender: text('gender'),
          profile_image_url: photo,
        }),
      })
      if (!res.error) return router.push(short ? '/explore' : '/profile')
      setError(`Profile not saved. ${res.error}`)
    } catch {
      setError('Profile not saved. Check your connection and try again.')
    }
    setSaving(false)
  }

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png'].includes(file.type)) return setError('Choose a JPG or PNG photo.')

    setUploading(true)
    setError(null)
    try {
      const [{ createClient }, blob] = await Promise.all([import('@/lib/supabase/client'), shrink(file)])
      const bucket = createClient().storage.from('avatars')
      const path = `${crypto.randomUUID()}.jpg`
      const { error: uploadError } = await bucket.upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' })
      if (uploadError) throw uploadError
      setPhoto(bucket.getPublicUrl(path).data.publicUrl)
    } catch (err) {
      setError(`Photo not uploaded. ${err instanceof Error ? err.message : 'Try again.'}`)
    }
    setUploading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {!short && (
        <div className="flex items-center gap-5">
          <Avatar name={initial?.name} src={photo} size={88} />
          <label className="btn-quiet h-11 cursor-pointer py-0 text-sm has-focus-visible:outline-2 has-focus-visible:outline-primary-600">
            {uploading ? 'Uploading…' : photo ? 'Change photo' : 'Add a photo'}
            <input type="file" accept="image/jpeg,image/png" className="sr-only" onChange={handlePhoto} disabled={uploading} />
          </label>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {!short && (
          <label className="block">
            <span className="field-label">Name</span>
            <input required name="name" type="text" autoComplete="name" defaultValue={initial?.name ?? ''} className="field" />
          </label>
        )}
        <label className="block">
          <span className="field-label">Age</span>
          <input required name="age" type="number" min="18" max="120" defaultValue={initial?.age ?? ''} className="field" />
        </label>
        <label className="block">
          <span className="field-label">City</span>
          <input required name="location" type="text" defaultValue={initial?.location ?? ''} className="field" placeholder="Delhi" />
        </label>
        {!short && (
          <label className="block">
            <span className="field-label">Gender</span>
            <select name="gender" defaultValue={initial?.gender ?? 'Prefer not to say'} className="field">
              <option>Male</option>
              <option>Female</option>
              <option>Prefer not to say</option>
            </select>
          </label>
        )}
      </div>
      <label className="block">
        <span className="field-label">About you</span>
        <textarea required name="bio" rows={4} defaultValue={initial?.bio ?? ''} className="field resize-none" placeholder="What are you like on a trip?" />
      </label>
      <InterestPicker
        label="Your interests"
        hint={`Pick up to ${MAX_INTERESTS}. We use them to match you with trips and people.`}
        value={interests}
        onChange={setInterests}
      />
      <div className={`grid gap-4 ${short ? '' : 'sm:grid-cols-3'}`}>
        <label className="block">
          <span className="field-label">Budget</span>
          <select name="budget_range" defaultValue={initial?.budget_range ?? 'Budget ($)'} className="field">
            {BUDGETS.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
          </select>
        </label>
        {!short && (
          <>
            <label className="block">
              <span className="field-label">Travel style</span>
              <select name="travel_style" defaultValue={initial?.travel_style ?? 'flexible'} className="field">
                <option value="solo">Solo</option>
                <option value="group">Group</option>
                <option value="flexible">Flexible</option>
              </select>
            </label>
            <label className="block">
              <span className="field-label">Looking for</span>
              <select name="looking_for" defaultValue={initial?.looking_for ?? 'travel partner'} className="field">
                <option value="travel partner">Travel partner</option>
                <option value="group">Group</option>
                <option value="local friends">Local friends</option>
              </select>
            </label>
          </>
        )}
      </div>
      {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 font-medium text-red-700">{error}</p>}
      <button type="submit" disabled={saving || uploading} className="btn-primary h-14 w-full text-lg">
        {saving ? 'Saving…' : short ? 'Save and see trips' : 'Save profile'}
      </button>
    </form>
  )
}
