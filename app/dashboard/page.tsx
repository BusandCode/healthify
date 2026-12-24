import type { Metadata } from 'next'
import Link from 'next/link'
import { Band } from '@/components/Band'
import { HospitalRow } from '@/components/HospitalRow'
import { Shell } from '@/components/Shell'
import { departments } from '@/lib/departments'
import { dayLabel, howSoon, timeLabel } from '@/lib/slots'
import { requireUser } from '@/lib/user'
import { isComing, savedBy, visitsOf } from '@/lib/visits'

export const metadata: Metadata = { title: 'Home' }

export default async function HomePage() {
  const user = await requireUser('/dashboard')
  const [visits, saved] = await Promise.all([visitsOf(user.id), savedBy(user.id)])
  const coming = visits.filter((visit) => isComing(visit))
  const next = coming.at(0)

  return (
    <Shell>
      <h1>{user.firstName ? `Hello, ${user.firstName}` : 'Hello'}</h1>
      <section className="mt-7 rounded-3xl bg-(--ceil) p-5 sm:p-8">
        {next ? (
          <>
            <h2 className="mb-5 text-[1.6rem]">Your next visit is {howSoon(next.dateTime)}</h2>
            <Band code={next.id} day={dayLabel(next.dateTime)} time={timeLabel(next.dateTime)} person={user.firstName} place={next.hospital.name} />
            <Link href="/dashboard/bookings" className="btn small mt-5">
              {coming.length > 1 ? `See all ${coming.length} visits` : 'Move or cancel it'}
            </Link>
          </>
        ) : (
          <>
            <h2 className="text-[1.6rem]">No visits coming up</h2>
            <p className="mt-2 mb-5">Find a hospital, see its fee, and choose a time.</p>
            <Link href="/explore" className="btn red">
              Find care
            </Link>
          </>
        )}
      </section>

      <h2 className="mt-12 mb-4 text-[1.6rem]">What do you need help with?</h2>
      <ul className="flex flex-wrap gap-2.5">
        {departments.map((item) => (
          <li key={item.name}>
            <Link href={`/explore?department=${encodeURIComponent(item.name)}`} className="btn line small">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>

      {saved.length > 0 && (
        <>
          <h2 className="mt-12 mb-4 text-[1.6rem]">Saved hospitals</h2>
          <ul className="rows">
            {saved.slice(0, 3).map((hospital) => (
              <HospitalRow key={hospital.id} hospital={hospital} saved />
            ))}
          </ul>
        </>
      )}
    </Shell>
  )
}
