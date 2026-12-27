const Block = ({ className }: { className: string }) => (
  <div className={`animate-pulse rounded-3xl bg-gray-100 ${className}`} />
)

export function BoardSkeleton() {
  return (
    <div role="status" aria-label="Loading trips">
      <div className="feed-frame gap-3 p-3 md:hidden">
        <Block className="h-11 shrink-0" />
        <Block className="flex-1" />
      </div>
      <div className="hidden md:block">
        <Block className="h-80" />
        <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 xl:grid-cols-3">
          {[0, 1, 2].map((i) => <Block key={i} className="h-96" />)}
        </div>
      </div>
    </div>
  )
}

export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="py-8">
      <Block className="h-9 w-56" />
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => <Block key={i} className="h-60" />)}
      </div>
    </div>
  )
}
