import type { Metadata } from 'next'
import Link from 'next/link'
import { signIn, signInWithGoogle } from '@/app/actions/auth'
import { ActionForm } from '@/components/forms'
import { Gate } from '@/components/Gate'
import { safeNext } from '@/lib/user'

export const metadata: Metadata = { title: 'Sign in' }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string | string[] }> }) {
  const next = safeNext((await searchParams).next)
  return (
    <Gate title="Sign in">
      <ActionForm action={signIn} submit="Sign in" className="grid gap-5" button="red">
        <input type="hidden" name="next" value={next} />
        <label className="field">
          <span>Email</span>
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <div className="field">
          <span className="flex justify-between gap-4">
            <label htmlFor="password">Password</label>
            <Link href="/forgot-password" className="underline underline-offset-4">
              Forgot it?
            </Link>
          </span>
          <input id="password" name="password" type="password" autoComplete="current-password" required />
        </div>
      </ActionForm>
      <ActionForm action={signInWithGoogle} submit="Continue with Google" className="grid gap-3" button="line">
        <input type="hidden" name="next" value={next} />
      </ActionForm>
      <p>
        New here?{' '}
        <Link href={`/signup?next=${encodeURIComponent(next)}`} className="font-bold underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </Gate>
  )
}
