'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Scene } from '@/components/ui/Scene'
import { InterestPicker } from '@/components/ui/InterestPicker'
import { createTrip, updateTrip } from '@/app/actions/manage-trips'
import { MAX_INTERESTS, cleanInterests } from '@/lib/interests'
import { BUDGETS, formatDates, moodOf } from '@/lib/trips'

export type TripInput = {
  destination: string
  start_date: string
  end_date: string
  budget: string
  description: string
  trip_type: 'duo' | 'group'
  gender_preference: string
  age_min: number
  age_max: number
  preferred_interests: string[]
  travel_style: string
  max_members: number
}

type Props = {
  initial?: Partial<TripInput>
  /** Set when editing an existing trip */
  tripId?: string
  acceptedCount?: number
  /** Trips from the older group_trips table have no matching preferences */
  isLegacy?: boolean
}

export function TripForm({ initial = {}, tripId, acceptedCount = 0, isLegacy = false }: Props) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [interests, setInterests] = useState(() => cleanInterests(initial.preferred_interests))
  const [form, setForm] = useState({
    destination: initial.destination ?? '',
    start_date: initial.start_date ?? '',
    end_date: initial.end_date ?? '',
    budget: initial.budget ?? 'Moderate ($$)',
    description: initial.description ?? '',
    trip_type: initial.trip_type ?? 'duo',
    gender_preference: initial.gender_preference ?? 'any',
    age_min: String(initial.age_min ?? 18),
    age_max: String(initial.age_max ?? 99),
    travel_style: initial.travel_style ?? 'flexible',
    max_members: String(initial.trip_type === 'group' ? initial.max_members ?? 4 : 4),
  })
  const bind = (key: keyof typeof form) => ({
    value: form[key],
    onChange: (e: { target: { value: string } }) => setForm((prev) => ({ ...prev, [key]: e.target.value })),
  })

  const isGroup = form.trip_type === 'group'
  const typeLocked = acceptedCount > 0

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (form.end_date < form.start_date) return setError('The end date is before the start date.')
    if (+form.age_max < +form.age_min) return setError('The maximum age is below the minimum age.')
    if (isGroup && +form.max_members < acceptedCount + 1) {
      return setError(`You already have ${acceptedCount + 1} people going, including you. Pick a bigger group size.`)
    }

    if (interests.length > MAX_INTERESTS) return setError(`Pick ${MAX_INTERESTS} interests at most.`)

    const basics = {
      destination: form.destination,
      start_date: form.start_date,
      end_date: form.end_date,
      budget: form.budget,
      description: form.description,
      gender_preference: form.gender_preference,
      max_members: isGroup ? +form.max_members : 2,
    }
    const full: TripInput = {
      ...basics,
      trip_type: form.trip_type as 'duo' | 'group',
      age_min: +form.age_min,
      age_max: +form.age_max,
      preferred_interests: interests,
      travel_style: form.travel_style,
    }

    setSaving(true)
    try {
      const res = tripId ? await updateTrip(tripId, isLegacy, isLegacy ? basics : full) : await createTrip(full)
      if (res.error) {
        setError(`Trip not saved. ${res.error}`)
        setSaving(false)
      } else {
        router.push(tripId ? `/my-trips/${tripId}` : '/my-trips')
      }
    } catch {
      setError('Trip not saved. Check your connection and try again.')
      setSaving(false)
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:gap-14">
      {/* The view updates as the destination is typed */}
      <aside className="lg:order-last">
        <div className="lg:sticky lg:top-24">
          <Scene
            key={moodOf(form.destination, form.travel_style)}
            mood={moodOf(form.destination, form.travel_style)}
            className="scene-in h-40 rounded-[1.75rem] lg:h-72"
          />
          <p className="mt-4 line-clamp-2 font-display text-2xl font-bold">{form.destination || 'Where are you going?'}</p>
          <p className="mt-1 text-gray-600">{formatDates(form.start_date, form.end_date)}</p>
        </div>
      </aside>

      <form onSubmit={handleSubmit} className="space-y-6">
        {!isLegacy && (
          <fieldset disabled={typeLocked}>
            <legend className="field-label">Who&apos;s going</legend>
            <div className="grid grid-cols-2 gap-3">
              {([['duo', 'Duo', 'You and one other person'], ['group', 'Group', 'You and a few others']] as const).map(([value, label, hint]) => (
                <label
                  key={value}
                  className={`rounded-2xl border p-4 has-focus-visible:outline-2 has-focus-visible:outline-primary-600 ${
                    form.trip_type === value ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-200 hover:border-gray-400'
                  } ${typeLocked ? 'opacity-60' : 'cursor-pointer'}`}
                >
                  <input type="radio" name="trip_type" className="sr-only" {...bind('trip_type')} value={value} checked={form.trip_type === value} />
                  <span className="block font-display text-lg font-semibold">{label}</span>
                  <span className={`text-sm ${form.trip_type === value ? 'text-gray-200' : 'text-gray-500'}`}>{hint}</span>
                </label>
              ))}
            </div>
            {typeLocked && <p className="mt-2 text-sm text-gray-500">You can&apos;t change this once someone has joined.</p>}
          </fieldset>
        )}

        <label className="block">
          <span className="field-label">Destination</span>
          <input required type="text" className="field" placeholder="Manali, Himachal" {...bind('destination')} />
        </label>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block min-w-0">
            <span className="field-label">Start date</span>
            <input required type="date" className="field" {...bind('start_date')} />
          </label>
          <label className="block min-w-0">
            <span className="field-label">End date</span>
            <input required type="date" min={form.start_date || undefined} className="field" {...bind('end_date')} />
          </label>
          <label className="block">
            <span className="field-label">Budget</span>
            <select className="field" {...bind('budget')}>
              {BUDGETS.map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}
            </select>
          </label>
          {isGroup && (
            <label className="block">
              <span className="field-label">Group size, including you</span>
              <select className="field" {...bind('max_members')}>
                {Array.from({ length: 19 }, (_, i) => i + 2).map((n) => (
                  <option key={n} value={n} disabled={n < acceptedCount + 1}>{n} people</option>
                ))}
              </select>
            </label>
          )}
        </div>
        <label className="block">
          <span className="field-label">The plan</span>
          <textarea required rows={4} className="field resize-none" placeholder="What will you do there, and who would you get along with?" {...bind('description')} />
        </label>

        <h2 className="pt-4 text-2xl font-bold">Who you want to travel with</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="field-label">Who can join</span>
            <select className="field" {...bind('gender_preference')}>
              <option value="any">Anyone</option>
              <option value="female_only">Women only</option>
              <option value="male_only">Men only</option>
            </select>
          </label>
          {!isLegacy && (
            <label className="block">
              <span className="field-label">Travel style</span>
              <select className="field" {...bind('travel_style')}>
                <option value="flexible">Flexible</option>
                <option value="relaxed">Relaxed</option>
                <option value="packed">Action packed</option>
                <option value="party">Party and nightlife</option>
                <option value="nature">Nature and outdoors</option>
              </select>
            </label>
          )}
        </div>
        {!isLegacy && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <label className="block">
                <span className="field-label">Minimum age</span>
                <input required type="number" min="18" max="99" className="field" {...bind('age_min')} />
              </label>
              <label className="block">
                <span className="field-label">Maximum age</span>
                <input required type="number" min="18" max="99" className="field" {...bind('age_max')} />
              </label>
            </div>
            <InterestPicker
              label="Interests for this trip"
              hint={`Optional, up to ${MAX_INTERESTS}. We match people on these as well as the interests on your profile.`}
              value={interests}
              onChange={setInterests}
            />
          </>
        )}

        {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 font-medium text-red-700">{error}</p>}
        <button type="submit" disabled={saving} className="btn-primary h-14 w-full text-lg">
          {tripId ? (saving ? 'Saving changes…' : 'Save changes') : saving ? 'Posting trip…' : 'Post trip'}
        </button>
      </form>
    </div>
  )
}
