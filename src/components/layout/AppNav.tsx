'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Briefcase, Compass, MapPin, MessageCircle, Plus, Users } from 'lucide-react'

const ITEMS = [
  { name: 'Explore', short: 'Explore', href: '/explore', icon: Compass },
  { name: 'Group trips', short: 'Groups', href: '/group-trips', icon: Users },
  { name: 'Local friends', short: 'Locals', href: '/local-friends', icon: MapPin },
  { name: 'My trips', short: 'My trips', href: '/my-trips', icon: Briefcase },
  { name: 'Chat', short: 'Chat', href: '/chat', icon: MessageCircle },
]

export function AppNav({ userMenu }: { userMenu: React.ReactNode }) {
  const pathname = usePathname()
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-gray-100 bg-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:px-6 md:h-16 lg:gap-6 lg:px-8">
          <Link href="/explore" className="font-display text-2xl font-bold tracking-tight text-primary-600">
            TripMate
          </Link>
          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {ITEMS.map(({ name, href }) => (
              <Link
                key={href}
                href={href}
                aria-current={isActive(href) ? 'page' : undefined}
                className={`whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium transition-colors lg:px-4 ${
                  isActive(href) ? 'bg-gray-900 text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                {name}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <Link
              href="/create-trip"
              className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full bg-primary-600 pl-3 pr-4 text-sm font-semibold text-white transition-colors hover:bg-primary-700"
            >
              <Plus className="h-4 w-4" aria-hidden /> Post<span className="md:max-lg:sr-only"> a trip</span>
            </Link>
            {userMenu}
          </div>
        </div>
      </header>

      <nav aria-label="Main" className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-gray-100 bg-white md:hidden">
        <div className="flex h-16">
          {ITEMS.map(({ short, href, icon: Icon }) => {
            const active = isActive(href)
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-1 flex-col items-center justify-center gap-1 text-xs font-medium ${
                  active ? 'text-primary-600' : 'text-gray-500'
                }`}
              >
                <Icon className="h-6 w-6" strokeWidth={active ? 2.4 : 1.9} aria-hidden />
                {short}
              </Link>
            )
          })}
        </div>
      </nav>
    </>
  )
}
