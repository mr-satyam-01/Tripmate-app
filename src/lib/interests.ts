export const MAX_INTERESTS = 10

/** Everything people can pick from. Labels are what gets stored, so renaming one needs an alias below. */
export const INTEREST_GROUPS: { title: string; items: string[] }[] = [
  { title: 'Outdoors', items: ['Trekking', 'Camping', 'Road trips', 'Bike rides', 'Beaches', 'Wildlife', 'Stargazing', 'Sunrises', 'Waterfalls', 'Cycling'] },
  { title: 'Adventure', items: ['Scuba diving', 'Surfing', 'Rafting', 'Paragliding', 'Skiing', 'Rock climbing', 'Bungee jumping', 'Kayaking'] },
  { title: 'Food and drink', items: ['Local food', 'Street food', 'Café hopping', 'Cooking', 'Vegetarian food', 'Fine dining', 'Chai breaks', 'Breweries'] },
  { title: 'Culture', items: ['History', 'Temples', 'Museums', 'Architecture', 'Festivals', 'Local markets', 'Art', 'Learning languages'] },
  { title: 'Going out', items: ['Music', 'Concerts', 'Nightlife', 'Dancing', 'Karaoke', 'Stand-up comedy', 'Board games', 'Shopping'] },
  { title: 'Creative', items: ['Photography', 'Making reels', 'Vlogging', 'Writing', 'Sketching', 'Playing guitar', 'Fashion', 'Thrifting'] },
  { title: 'Taking it easy', items: ['Slow travel', 'Yoga', 'Meditation', 'Reading', 'Spa days', 'Homestays', 'Hostels', 'Volunteering'] },
  { title: 'Everyday', items: ['Movies', 'Anime', 'K-dramas', 'Gaming', 'Cricket', 'Football', 'Fitness', 'Running', 'Pets', 'Startups'] },
]

/** Common ways people typed these before there was a list to pick from. */
const ALIASES: Record<string, string> = {
  hiking: 'Trekking', hikes: 'Trekking', hike: 'Trekking', trek: 'Trekking', treks: 'Trekking', mountains: 'Trekking',
  camp: 'Camping', 'road trip': 'Road trips', roadtrips: 'Road trips', biking: 'Bike rides', bikes: 'Bike rides',
  beach: 'Beaches', scuba: 'Scuba diving', diving: 'Scuba diving', climbing: 'Rock climbing',
  food: 'Local food', foodie: 'Local food', eating: 'Local food', coffee: 'Café hopping', cafes: 'Café hopping', 'cafe hopping': 'Café hopping',
  historical: 'History', heritage: 'History', temple: 'Temples', museum: 'Museums', languages: 'Learning languages',
  party: 'Nightlife', parties: 'Nightlife', partying: 'Nightlife', clubbing: 'Nightlife', dance: 'Dancing', songs: 'Music',
  photos: 'Photography', photo: 'Photography', reels: 'Making reels', vlogs: 'Vlogging', drawing: 'Sketching', guitar: 'Playing guitar',
  books: 'Reading', movie: 'Movies', films: 'Movies', games: 'Gaming', gym: 'Fitness', workout: 'Fitness',
}

const LABELS = new Map(INTEREST_GROUPS.flatMap((g) => g.items).map((label) => [label.toLowerCase(), label]))

/** Tidies a stored list: known interests get their listed name, anything else is kept as typed, repeats go. */
export function cleanInterests(list: string[] | null | undefined) {
  const seen = new Map<string, string>()
  for (const raw of list ?? []) {
    const typed = raw.trim()
    const key = typed.toLowerCase()
    const label = LABELS.get(key) ?? (Object.hasOwn(ALIASES, key) ? ALIASES[key] : typed)
    if (label && !seen.has(label.toLowerCase())) seen.set(label.toLowerCase(), label)
  }
  return [...seen.values()]
}

export function commonInterests(mine: string[] | null | undefined, theirs: string[] | null | undefined) {
  const others = new Set(cleanInterests(theirs).map((i) => i.toLowerCase()))
  return cleanInterests(mine).filter((i) => others.has(i.toLowerCase()))
}

/** "Trekking, Music, Art and 2 more" */
export function listInterests(list: string[], max = 3) {
  const extra = list.length - max
  return list.slice(0, max).join(', ') + (extra > 0 ? ` and ${extra} more` : '')
}
