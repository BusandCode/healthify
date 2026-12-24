import type { Metadata } from 'next'
import Link from 'next/link'
import { signInWithGoogle, signUp } from '@/app/actions/auth'
import { ActionForm } from '@/components/forms'
import { Gate } from '@/components/Gate'
import { safeNext } from '@/lib/user'

export const metadata: Metadata = { title: 'Create an account' }

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const next = safeNext((await searchParams).next)
  return (
    <Gate title="Create your account">
      <ActionForm action={signUp} submit="Create account" className="grid gap-5" button="red">
        <input type="hidden" name="next" value={next} />
        <div className="grid grid-cols-2 gap-4">
          <label className="field">
            <span>First name</span>
            <input name="firstName" autoComplete="given-name" maxLength={60} required />
          </label>
          <label className="field">
            <span>Last name</span>
            <input name="lastName" autoComplete="family-name" maxLength={60} required />
          </label>
        </div>
        <label className="field">
          <span>Email</span>
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label className="field">
          <span>Password, 8 characters or more</span>
          <input name="password" type="password" autoComplete="new-password" minLength={8} required />
        </label>
      </ActionForm>
      <ActionForm action={signInWithGoogle} submit="Continue with Google" className="grid gap-3" button="line">
        <input type="hidden" name="next" value={next} />
      </ActionForm>
      <p>
        Have an account?{' '}
        <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-bold underline underline-offset-4">
          Sign in
        </Link>
      </p>
    </Gate>
  )
}
