import { ProfileForm } from '@/components/people/ProfileForm'

export default function OnboardingPage() {
  return (
    <>
      <h1 className="text-4xl font-bold">Tell people who you are</h1>
      <p className="mb-8 mt-3 text-lg text-gray-600">We use this to rank trips by how well you&apos;ll get along.</p>
      <ProfileForm short />
    </>
  )
}
