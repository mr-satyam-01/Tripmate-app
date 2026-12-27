'use client'

export default function AppError({ unstable_retry }: { error: Error; unstable_retry: () => void }) {
  return (
    <div className="py-24 text-center">
      <h1 className="text-3xl font-bold">This page didn&apos;t load</h1>
      <p className="mt-2 text-gray-600">Check your connection, then try again.</p>
      <button type="button" onClick={() => unstable_retry()} className="btn-primary mt-6">Try again</button>
    </div>
  )
}
