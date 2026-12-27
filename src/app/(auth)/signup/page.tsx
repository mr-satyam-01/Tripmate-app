import Link from 'next/link'
import { AuthForm } from '@/components/auth/AuthForm'

export default function SignupPage() {
  return (
    <>
      <h1 className="text-4xl font-bold">Join TripMate</h1>
      <p className="mt-3 text-lg text-gray-600">Find people headed where you&apos;re headed.</p>
      <AuthForm mode="signup" />
      <p className="mt-6 text-gray-600">
        Already have an account? <Link href="/login" className="font-semibold text-primary-600 underline underline-offset-4">Sign in</Link>
      </p>
    </>
  )
}
