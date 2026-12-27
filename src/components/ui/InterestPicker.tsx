'use client'

import { useId, useRef } from 'react'
import { Plus, X } from 'lucide-react'
import { INTEREST_GROUPS, MAX_INTERESTS } from '@/lib/interests'

type Props = {
  label: string
  hint: string
  value: string[]
  onChange: (value: string[]) => void
}

const LISTED = new Set(INTEREST_GROUPS.flatMap((g) => g.items))

/** Shows the picked interests, and opens a sheet with the full list to choose from. */
export function InterestPicker({ label, hint, value, onChange }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const id = useId()
  const full = value.length >= MAX_INTERESTS

  const toggle = (interest: string) =>
    onChange(value.includes(interest) ? value.filter((i) => i !== interest) : [...value, interest])

  // Interests typed before the list existed can still be seen and removed
  const typed = value.filter((i) => !LISTED.has(i))
  const groups = typed.length ? [{ title: 'Added by you', items: typed }, ...INTEREST_GROUPS] : INTEREST_GROUPS

  return (
    <div role="group" aria-labelledby={`${id}-label`} aria-describedby={`${id}-hint`}>
      <p id={`${id}-label`} className="field-label">{label}</p>
      <p id={`${id}-hint`} className="-mt-1 mb-3 text-sm text-gray-500">{hint}</p>
      <div className="flex flex-wrap gap-2">
        {value.map((interest) => (
          <button
            key={interest}
            type="button"
            aria-label={`Remove ${interest}`}
            onClick={() => toggle(interest)}
            className="inline-flex h-11 items-center gap-1.5 rounded-full bg-gray-900 pl-4 pr-3 text-sm font-semibold text-white hover:bg-gray-700"
          >
            {interest}
            <X className="h-4 w-4" aria-hidden />
          </button>
        ))}
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
          className="inline-flex h-11 items-center gap-1.5 rounded-full border border-gray-300 pl-3 pr-4 text-sm font-semibold text-gray-800 hover:border-gray-900"
        >
          <Plus className="h-4 w-4" aria-hidden />
          {value.length ? 'Change interests' : 'Choose interests'}
        </button>
      </div>

      <dialog
        ref={dialog}
        aria-labelledby={`${id}-title`}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-0 mt-auto w-full max-w-none overflow-hidden rounded-t-[1.75rem] bg-white text-gray-900 max-md:max-h-none md:m-auto md:max-w-xl md:rounded-[1.75rem]"
      >
        <div className="flex h-[92dvh] flex-col md:h-[min(44rem,88dvh)]">
          <div className="flex items-start justify-between gap-4 px-6 pb-4 pt-6">
            <div>
              <h2 id={`${id}-title`} className="text-2xl font-bold">{label}</h2>
              <p aria-live="polite" className="mt-1 text-gray-600">
                {value.length > MAX_INTERESTS
                  ? `Remove ${value.length - MAX_INTERESTS} to get down to ${MAX_INTERESTS}`
                  : full
                    ? `That's all ${MAX_INTERESTS}. Tap one to swap it out.`
                    : `${value.length} of ${MAX_INTERESTS} picked`}
              </p>
            </div>
            <button type="button" aria-label="Close interests" onClick={() => dialog.current?.close()} className="-mr-2 rounded-full p-2 hover:bg-gray-100">
              <X className="h-6 w-6" aria-hidden />
            </button>
          </div>

          <div className="min-h-0 flex-1 space-y-7 overflow-y-auto overscroll-contain px-6 pb-6 pt-1">
            {groups.map((group) => (
              <section key={group.title}>
                <h3 className="mb-3 text-lg font-semibold">{group.title}</h3>
                <div className="flex flex-wrap gap-2">
                  {group.items.map((interest) => {
                    const picked = value.includes(interest)
                    return (
                      <button
                        key={interest}
                        type="button"
                        aria-pressed={picked}
                        disabled={full && !picked}
                        onClick={() => toggle(interest)}
                        className={`h-11 rounded-full px-4 text-sm font-semibold transition-colors ${
                          picked ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-800 enabled:hover:bg-gray-200 disabled:text-gray-400'
                        }`}
                      >
                        {interest}
                      </button>
                    )
                  })}
                </div>
              </section>
            ))}
          </div>

          <div className="border-t border-gray-100 px-6 pt-4 [padding-bottom:calc(1rem+env(safe-area-inset-bottom))]">
            <button type="button" className="btn-primary h-13 w-full" onClick={() => dialog.current?.close()}>Done</button>
          </div>
        </div>
      </dialog>
    </div>
  )
}
