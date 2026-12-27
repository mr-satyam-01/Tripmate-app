import { cleanInterests } from '@/lib/interests'
import { isEligible, monthKey, moodOf, type Mood, type Trip, type Viewer } from '@/lib/trips'

export type Filters = {
  location: string
  mood: Mood | ''
  month: string
  budget: string
  interests: string
  audience: '' | 'female_only' | 'male_only'
  gender: '' | 'female'
  verified: '' | 'true'
}

export const NO_FILTERS: Filters = {
  location: '', mood: '', month: '', budget: '', interests: '', audience: '', gender: '', verified: '',
}

const KEYS = Object.keys(NO_FILTERS) as (keyof Filters)[]

export function readFilters(params: Record<string, string | string[] | undefined>): Filters {
  const read = Object.fromEntries(KEYS.map((k) => [k, typeof params[k] === 'string' ? params[k] : '']))
  return { ...NO_FILTERS, ...read }
}

export function toQuery(filters: Filters) {
  const params = new URLSearchParams()
  for (const key of KEYS) if (filters[key]) params.set(key, filters[key])
  const query = params.toString()
  return query ? `?${query}` : ''
}

/** Filters that live inside the panel, for the count on the Filters button. */
export const panelCount = (f: Filters) =>
  [f.location, f.month, f.budget, f.interests, f.audience, f.gender, f.verified].filter(Boolean).length

export function applyFilters(trips: Trip[], f: Filters, viewer: Viewer) {
  const place = f.location.trim().toLowerCase()
  // "hiking" also finds Trekking, and part of a word is enough
  const typed = f.interests.split(',')
  const wanted = [...new Set([...typed, ...cleanInterests(typed)].map((s) => s.trim().toLowerCase()).filter(Boolean))]

  return trips.filter((t) => {
    // People who have set a gender only see trips they can join
    if (viewer.gender && !isEligible(t, viewer.gender)) return false
    if (place && !t.destination.toLowerCase().includes(place)) return false
    if (f.mood && moodOf(t.destination, t.travel_style) !== f.mood) return false
    if (f.month && (monthKey(t.start_date) > f.month || monthKey(t.end_date) < f.month)) return false
    if (f.budget && t.budget !== f.budget) return false
    if (f.audience && t.gender_preference !== f.audience) return false
    if (f.gender === 'female' && t.users?.gender?.toLowerCase() !== 'female') return false
    if (f.verified && !t.users?.verified) return false
    if (wanted.length && !wanted.some((w) => cleanInterests(t.users?.interests).some((i) => i.toLowerCase().includes(w)))) return false
    return true
  })
}
