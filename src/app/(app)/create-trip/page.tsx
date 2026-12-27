import { TripForm } from '@/components/trips/TripForm'

export default function CreateTripPage() {
  return (
    <div className="mx-auto max-w-5xl py-8">
      <h1 className="mb-8 text-4xl font-bold">Post a trip</h1>
      <TripForm />
    </div>
  )
}
