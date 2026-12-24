import { ArrowLeft, MapPin } from 'lucide-react'
import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { bookVisit } from '@/app/actions/bookings'
import { ActionForm, SaveButton } from '@/components/forms'
import { Shell } from '@/components/Shell'
import { SlotPicker } from '@/components/SlotPicker'
import { departments, departmentTitle, naira } from '@/lib/departments'
import { findHospital } from '@/lib/hospitals'
import { openDays } from '@/lib/slots'
import { currentUser } from '@/lib/user'
import { savedBy } from '@/lib/visits'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: (await findHospital((await params).id))?.name ?? 'Hospital not found' }
}

export default async function HospitalPage({ params }: Props) {
  const hospital = await findHospital((await params).id)
  if (!hospital) notFound()
  const user = await currentUser()
  const saved = user ? (await savedBy(user.id)).some((item) => item.id === hospital.id) : false
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${hospital.name}, ${hospital.address}, Lagos`)}`

  return (
    <Shell>
      <Link href="/explore" className="mb-5 inline-flex items-center gap-2 font-bold hover:underline">
        <ArrowLeft size={20} aria-hidden /> All hospitals
      </Link>
      <div className="grid gap-10 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14">
        <div>
          <Image src={hospital.image} alt="" width={900} height={560} priority className="aspect-16/10 w-full rounded-3xl object-cover" />
          <div className="mt-6 flex items-start justify-between gap-4">
            <h1>{hospital.name}</h1>
            <SaveButton hospitalId={hospital.id} name={hospital.name} saved={saved} />
          </div>
          <p className="mt-3">
            {hospital.address}.{' '}
            <a href={map} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 align-bottom font-bold underline underline-offset-4">
              <MapPin size={18} aria-hidden /> Open the map
            </a>
          </p>
          <a href="#book" className="btn red mt-5 w-full lg:hidden">
            Book for {naira(hospital.fee)}
          </a>
          <h2 className="mt-9 mb-3 text-[1.5rem]">What they treat</h2>
          <dl className="rows">
            {hospital.specializations.map((name) => (
              <div key={name} className="grid gap-x-6 border-b border-(--line) py-3 sm:grid-cols-[12rem_1fr]">
                <dt className="font-bold">{departmentTitle(name)}</dt>
                <dd className="text-(--soft)">{departments.find((item) => item.name === name)?.helps}</dd>
              </div>
            ))}
          </dl>
          <h2 className="mt-9 mb-3 text-[1.5rem]">Ways to pay</h2>
          <p className="flex flex-wrap gap-2">
            {hospital.insurances.map((name) => (
              <span key={name} className="tag">
                {name}
              </span>
            ))}
          </p>
        </div>

        <section aria-labelledby="book" className="h-fit rounded-3xl bg-(--ceil) p-5 sm:p-7 lg:sticky lg:top-24">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <h2 id="book" className="text-[1.9rem]">Book a visit</h2>
            <p className="fee">
              <strong>{naira(hospital.fee)}</strong> first visit
            </p>
          </div>
          <ActionForm action={bookVisit} className="grid gap-5" button="red" submit={user ? 'Book this visit' : 'Sign in to book'}>
            <input type="hidden" name="hospitalId" value={hospital.id} />
            <SlotPicker days={openDays()} />
          </ActionForm>
          <p className="mt-4">You pay the hospital, not Healthify. Call them to confirm before you travel.</p>
        </section>
      </div>
    </Shell>
  )
}
