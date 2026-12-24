import type { Metadata } from 'next'
import Link from 'next/link'
import { HospitalRow } from '@/components/HospitalRow'
import { Search } from '@/components/Search'
import { Shell } from '@/components/Shell'
import { findHospitals, readSearch } from '@/lib/hospitals'
import { currentUser } from '@/lib/user'
import { savedBy } from '@/lib/visits'

export const metadata: Metadata = { title: 'Find care' }

export default async function ExplorePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const search = readSearch(await searchParams)
  const user = await currentUser()
  const [hospitals, saved] = await Promise.all([findHospitals(search), user ? savedBy(user.id) : []])
  const savedIds = new Set(saved.map((hospital) => hospital.id))

  return (
    <Shell>
      <h1 className="mb-6">Find care</h1>
      <Search values={search} />
      <p className="mt-8 mb-3 font-bold" role="status">
        {hospitals.length === 0 ? 'No hospital matches all of that.' : hospitals.length === 1 ? '1 hospital' : `${hospitals.length} hospitals`}
      </p>
      {hospitals.length === 0 ? (
        <p>
          Try a higher fee or another area, or <Link className="font-bold underline" href="/explore">see every hospital</Link>.
        </p>
      ) : (
        <ul className="rows">
          {hospitals.map((hospital) => (
            <HospitalRow key={hospital.id} hospital={hospital} saved={savedIds.has(hospital.id)} />
          ))}
        </ul>
      )}
    </Shell>
  )
}
