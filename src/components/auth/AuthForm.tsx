'use client'

import { useState } from 'react'
import { login, signup } from '@/app/actions/auth'

export function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const isSignup = mode === 'signup'

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const res = await (isSignup ? signup : login)(new FormData(e.currentTarget))
    if (res?.error) setError(res.error)
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-4">
      {isSignup && (
        <label className="block">
          <span className="field-label">Name</span>
          <input name="name" type="text" autoComplete="name" required className="field" />
        </label>
      )}
      <label className="block">
        <span className="field-label">Email</span>
        <input name="email" type="email" autoComplete="email" required className="field" />
      </label>
      <label className="block">
        <span className="field-label">Password</span>
        <input name="password" type="password" autoComplete={isSignup ? 'new-password' : 'current-password'} required className="field" />
      </label>
      {error && <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 font-medium text-red-700">{error}</p>}
      <button type="submit" disabled={loading} className="btn-primary h-14 w-full text-lg">
        {isSignup ? (loading ? 'Creating account…' : 'Create account') : loading ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
