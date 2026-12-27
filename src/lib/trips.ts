export type Person = {
  id: string
  name: string | null
  age: number | null
  gender: string | null
  location: string | null
  bio: string | null
  interests: string[] | null
  verified: boolean | null
  profile_image_url: string | null
}

export type Viewer = Person & { budget_range: string | null }

export type Trip = {
  id: string
  user_id: string
  destination: string
  start_date: string
  end_date: string
  budget: string | null
  description: string | null
  trip_type: 'duo' | 'group'
  gender_preference: string | null
  age_min: number | null
  age_max: number | null
  preferred_interests: string[] | null
  travel_style: string | null
  max_members: number | null
  users: Person | null
  duo_trip_requests: { user_id: string }[]
}

export type RequestStatus = 'pending' | 'accepted' | 'rejected'

export const PERSON_COLUMNS =
  'id, name, age, gender, location, bio, interests, verified, profile_image_url'

export const TRIP_COLUMNS =
  'id, user_id, destination, start_date, end_date, budget, description, trip_type, gender_preference, age_min, age_max, preferred_interests, travel_style, max_members'

export const BUDGETS = [
  { value: 'Budget ($)', label: 'Budget-friendly' },
  { value: 'Moderate ($$)', label: 'Mid-range' },
  { value: 'Luxury ($$$)', label: 'Luxury' },
]

export const budgetLabel = (value: string | null) =>
  BUDGETS.find((b) => b.value === value)?.label ?? value

/* ---------- Dates. Formatted in UTC so server and browser always agree. ---------- */

const fmt = (iso: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(new Date(iso))

export function formatDates(start: string, end: string) {
  if (!start || !end) return 'Dates not set'
  const sameYear = start.slice(0, 4) === end.slice(0, 4)
  const sameMonth = sameYear && start.slice(5, 7) === end.slice(5, 7)
  const from = fmt(start, sameMonth
    ? { day: 'numeric' }
    : { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }) })
  return `${from} – ${fmt(end, { day: 'numeric', month: 'short', year: 'numeric' })}`
}

export function nights(start: string, end: string) {
  const n = Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000)
  if (!Number.isFinite(n) || n < 1) return 'Day trip'
  return n === 1 ? '1 night' : `${n} nights`
}

export const monthKey = (iso: string) => iso.slice(0, 7)
export const monthLabel = (key: string) => fmt(`${key}-01`, { month: 'long', year: 'numeric' })
export const isPast = (trip: Pick<Trip, 'end_date'>, today: string) => trip.end_date < today

/* ---------- Scenery ---------- */

export type Mood = 'mountains' | 'beach' | 'heritage' | 'backwaters' | 'city' | 'forest' | 'road'

export const MOODS: { id: Mood; label: string }[] = [
  { id: 'mountains', label: 'Mountains' },
  { id: 'beach', label: 'Beaches' },
  { id: 'heritage', label: 'Forts & deserts' },
  { id: 'backwaters', label: 'Lakes & rivers' },
  { id: 'forest', label: 'Forests' },
  { id: 'city', label: 'Cities' },
]

const PLACES: [Mood, RegExp][] = [
  ['backwaters', /allepp|alappuzha|kumarakom|backwater|rishikesh|srinagar|nainital|udaipur|varanasi|banaras|dal lake|venice|amsterdam|\blakes?\b|\briver/i],
  ['beach', /\bgoa\b|gokarna|varkala|kovalam|andaman|havelock|pondi|puducherry|\bpuri\b|\bdiu\b|daman|alibaug|lakshadweep|\bbali\b|phuket|krabi|maldives|thailand|sri lanka|hawaii|miami|cancun|beach|island/i],
  ['mountains', /manali|himachal|shimla|spiti|\bleh\b|ladakh|kasol|kullu|dharamsh|mcleod|bir\b|billing|auli|uttarakhand|mussoorie|kedarnath|badrinath|himalaya|sikkim|gangtok|darjeeling|tawang|gulmarg|nepal|everest|pokhara|bhutan|alps|swiss|switzerland|hampta|trek|mountain|hills?\b/i],
  ['heritage', /jaipur|rajasthan|jodhpur|jaisalmer|pushkar|bikaner|agra|taj mahal|hampi|khajuraho|orchha|gwalior|kutch|kachchh|bhuj|amritsar|ajanta|ellora|egypt|cairo|petra|\brome\b|athens|desert|\bfort|temple/i],
  ['forest', /munnar|wayanad|coorg|kodagu|ooty|meghalaya|shillong|cherrapun|assam|kaziranga|corbett|ranthambore|\bgir\b|bandipur|kodaikanal|araku|mahabaleshwar|lonavala|amazon|forest|jungle|safari|wildlife|waterfall/i],
  ['city', /mumbai|delhi|bangalore|bengaluru|hyderabad|chennai|kolkata|pune|ahmedabad|gurgaon|noida|chandigarh|lucknow|tokyo|kyoto|paris|london|new york|dubai|singapore|hong kong|bangkok|seoul|barcelona|berlin|istanbul|\bcity/i],
  // States that hold several landscapes: only used when no town matched above
  ['backwaters', /kerala|kashmir/i],
]

export function moodOf(destination: string, travelStyle?: string | null): Mood {
  for (const [mood, pattern] of PLACES) if (pattern.test(destination)) return mood
  return travelStyle === 'nature' ? 'forest' : 'road'
}

/* ---------- Matching ---------- */

const lower = (list: string[] | null | undefined) =>
  (list ?? []).map((i) => i.trim().toLowerCase()).filter(Boolean)

/** Interests the viewer shares with the trip or its host, in the viewer's own wording. */
export function sharedInterests(trip: Trip, viewer: Viewer) {
  const theirs = new Set([...lower(trip.preferred_interests), ...lower(trip.users?.interests)])
  return (viewer.interests ?? []).filter((i) => theirs.has(i.trim().toLowerCase()))
}

export function matchScore(trip: Trip, viewer: Viewer) {
  let score = 50

  const wanted = lower(trip.preferred_interests)
  const mine = new Set(lower(viewer.interests))
  score += wanted.length && viewer.interests
    ? (wanted.filter((i) => mine.has(i)).length / wanted.length) * 30
    : 15

  if (trip.budget === viewer.budget_range) score += 15

  if (!trip.gender_preference || trip.gender_preference === 'any') score += 15
  else score += isEligible(trip, viewer.gender) ? 20 : -30

  if (viewer.age) {
    const inRange = viewer.age >= (trip.age_min ?? 0) && viewer.age <= (trip.age_max ?? 200)
    score += inRange ? 15 : -20
  }

  return Math.round(Math.max(0, Math.min(100, score)))
}

export function isEligible(trip: Pick<Trip, 'gender_preference'>, gender: string | null) {
  const preference = trip.gender_preference?.toLowerCase() || 'any'
  if (preference === 'female_only') return gender?.toLowerCase() === 'female'
  if (preference === 'male_only') return gender?.toLowerCase() === 'male'
  return true
}
