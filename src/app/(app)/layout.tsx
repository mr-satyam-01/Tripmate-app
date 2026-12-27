import { Suspense } from 'react'
import { AppNav } from '@/components/layout/AppNav'
import { UserMenu } from '@/components/layout/UserMenu'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AppNav
        userMenu={
          <Suspense fallback={<span className="h-10 w-10 rounded-full bg-gray-100" />}>
            <UserMenu />
          </Suspense>
        }
      />
      <main className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 md:pb-16 lg:px-8">{children}</main>
    </>
  )
}
