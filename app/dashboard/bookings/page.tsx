import type { Metadata } from 'next'
import Link from 'next/link'
import { cancelVisit, moveVisit } from '@/app/actions/bookings'
import { Band } from '@/components/Band'
import { ActionForm } from '@/components/forms'
import { Shell } from '@/components/Shell'
import { SlotPicker } from '@/components/SlotPicker'
import { StartAtTop } from '@/components/StartAtTop'
import { dayLabel, openDays, timeLabel } from '@/lib/slots'
import { requireUser } from '@/lib/user'
import { isComing, visitsOf, type Visit } from '@/lib/visits'

export const metadata: Metadata = { title: 'Your visits' }

export default async function VisitsPage({ searchParams }: { searchParams: Promise<{ new?: string | string[] }> }) {
  const user = await requireUser('/dashboard/bookings')
  const [visits, { new: fresh }] = await Promise.all([visitsOf(user.id), searchParams])
  const coming = visits.filter((visit) => isComing(visit))
  const past = visits.filter((visit) => !isComing(visit)).reverse()
  const days = openDays()
  const band = (visit: Visit, look = '') => (
    <Band code={visit.id} day={dayLabel(visit.dateTime)} time={timeLabel(visit.dateTime)} person={user.firstName} place={visit.hospital.name} look={look}>
      {look === 'cut' && <p className="font-bold text-(--blood)">Cancelled</p>}
    </Band>
  )

  return (
    <Shell>
      <h1 className="mb-7">Your visits</h1>
      {coming.some((visit) => visit.id === fresh) && (
        <p role="status" className="note good mb-6">
          Your visit is saved. Call the hospital to confirm before you travel, and take your ID and any cover card.
          <StartAtTop />
        </p>
      )}
      {coming.length === 0 ? (
        <div className="rounded-3xl bg-(--ceil) p-6 sm:p-8">
          <h2 className="mb-4 text-[1.6rem]">Nothing coming up</h2>
          <Link href="/explore" className="btn red">
            Find care
          </Link>
        </div>
      ) : (
        <ul className="grid gap-8">
          {coming.map((visit) => (
            <li key={`${visit.id}${visit.dateTime.getTime()}`} className="grid gap-3">
              {band(visit, visit.id === fresh ? 'fresh' : '')}
              <div className="flex flex-wrap items-start gap-3">
                <details className="group order-3 w-full open:order-3 sm:order-0 sm:w-auto sm:open:w-full">
                  <summary className="btn line small list-none">Move to another time</summary>
                  <ActionForm action={moveVisit} submit="Move visit" className="mt-4 grid gap-5 rounded-3xl bg-(--ceil) p-5 sm:max-w-2xl">
                    <input type="hidden" name="visitId" value={visit.id} />
                    <SlotPicker days={days} />
                  </ActionForm>
                </details>
                <Link href={`/explore/${visit.hospitalId}`} className="btn line small">
                  Hospital details
                </Link>
                <details>
                  <summary className="btn line small list-none">Cancel</summary>
                  <ActionForm action={cancelVisit} submit="Yes, cancel this visit" button="red small" className="mt-3 grid gap-3">
                    <input type="hidden" name="visitId" value={visit.id} />
                  </ActionForm>
                </details>
              </div>
            </li>
          ))}
        </ul>
      )}
      {past.length > 0 && (
        <>
          <h2 className="mt-14 mb-5 text-[1.6rem]">Before</h2>
          <ul className="grid gap-4">
            {past.map((visit) => (
              <li key={visit.id}>{band(visit, visit.status === 'cancelled' ? 'cut' : 'old')}</li>
            ))}
          </ul>
        </>
      )}
    </Shell>
  )
}
