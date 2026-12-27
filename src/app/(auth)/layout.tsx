import { Scene } from '@/components/ui/Scene'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-dvh grid-rows-[11rem_1fr] md:grid-cols-2 md:grid-rows-1">
      <Scene mood="mountains" className="md:sticky md:top-0 md:h-dvh" />
      <div className="flex flex-col justify-center px-6 py-10 md:px-12">
        <div className="mx-auto w-full max-w-md">
          <p className="mb-6 font-display text-2xl font-bold text-primary-600">TripMate</p>
          {children}
        </div>
      </div>
    </main>
  )
}
