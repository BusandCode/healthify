import type { Metadata } from 'next'
import Link from 'next/link'
import { HospitalRow } from '@/components/HospitalRow'
import { Shell } from '@/components/Shell'
import { requireUser } from '@/lib/user'
import { savedBy } from '@/lib/visits'

export const metadata: Metadata = { title: 'Saved hospitals' }

export default async function SavedPage() {
  const user = await requireUser('/dashboard/saved')
  const saved = await savedBy(user.id)
  return (
    <Shell>
      <h1 className="mb-7">Saved hospitals</h1>
      {saved.length === 0 ? (
        <div className="rounded-3xl bg-(--ceil) p-6 sm:p-8">
          <h2 className="text-[1.6rem]">None yet</h2>
          <p className="mt-2 mb-5">Tap the heart beside a hospital to keep it here.</p>
          <Link href="/explore" className="btn red">
            Find care
          </Link>
        </div>
      ) : (
        <ul className="rows">
          {saved.map((hospital) => (
            <HospitalRow key={hospital.id} hospital={hospital} saved />
          ))}
        </ul>
      )}
    </Shell>
  )
}
