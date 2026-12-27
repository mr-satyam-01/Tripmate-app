import Link from 'next/link'
import { AuthForm } from '@/components/auth/AuthForm'

export default function LoginPage() {
  return (
    <>
      <h1 className="text-4xl font-bold">Your next trip has company</h1>
      <p className="mt-3 text-lg text-gray-600">Sign in to see who&apos;s going where.</p>
      <AuthForm mode="login" />
      <p className="mt-6 text-gray-600">
        New here? <Link href="/signup" className="font-semibold text-primary-600 underline underline-offset-4">Create an account</Link>
      </p>
    </>
  )
}
