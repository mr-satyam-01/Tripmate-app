'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { logout } from '@/app/actions/auth'

export function UserMenuButton({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !root.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const item = 'block w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-gray-700 hover:bg-gray-100'

  return (
    <div ref={root} className="relative">
      <button type="button" aria-label="Your account" aria-expanded={open} onClick={() => setOpen(!open)} className="block rounded-full">
        {children}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-48 rounded-2xl border border-gray-100 bg-white p-1.5 shadow-xl">
          <Link href="/profile" onClick={() => setOpen(false)} className={item}>View profile</Link>
          <Link href="/profile/edit" onClick={() => setOpen(false)} className={item}>Edit profile</Link>
          <form action={logout}>
            <button type="submit" className={item}>Sign out</button>
          </form>
        </div>
      )}
    </div>
  )
}
