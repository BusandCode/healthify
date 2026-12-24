import type { Metadata } from 'next'
import Link from 'next/link'
import { signOut, updateName } from '@/app/actions/auth'
import { ActionForm } from '@/components/forms'
import { Shell } from '@/components/Shell'
import { requireUser } from '@/lib/user'

export const metadata: Metadata = { title: 'Your profile' }

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ changed?: string | string[] }> }) {
  const user = await requireUser('/dashboard/profile')
  const { changed } = await searchParams
  return (
    <Shell>
      <h1 className="mb-7">Your profile</h1>
      {changed === 'password' && (
        <p role="status" className="note good mb-6">
          Your password has been changed.
        </p>
      )}
      <div className="grid gap-12 lg:grid-cols-2">
        <ActionForm action={updateName} submit="Save name" className="grid h-fit gap-5" button="justify-self-start">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="field">
              <span>First name</span>
              <input name="firstName" defaultValue={user.firstName} autoComplete="given-name" maxLength={60} required />
            </label>
            <label className="field">
              <span>Last name</span>
              <input name="lastName" defaultValue={user.lastName} autoComplete="family-name" maxLength={60} required />
            </label>
          </div>
          <p>This name is printed on your visit bands.</p>
        </ActionForm>
        <dl className="rows h-fit">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-(--line) py-4">
            <dt className="font-bold">Email</dt>
            <dd className="break-all">{user.email}</dd>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-(--line) py-4">
            <dt className="font-bold">Password</dt>
            <dd>
              <Link href="/reset-password" className="btn line small">
                Change password
              </Link>
            </dd>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-(--line) py-4">
            <dt className="font-bold">This device</dt>
            <dd>
              <form action={signOut}>
                <button className="btn small">Sign out</button>
              </form>
            </dd>
          </div>
        </dl>
      </div>
    </Shell>
  )
}
