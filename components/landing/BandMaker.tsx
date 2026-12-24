'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Band } from '@/components/Band'
import { SlotPicker } from '@/components/SlotPicker'
import type { Day } from '@/lib/slots'

/** Try booking before signing up: choose a time and the wristband prints. */
export function BandMaker({ days, place }: { days: Day[]; place: string }) {
  const [name, setName] = useState('')
  const [picked, setPicked] = useState<{ day: Day; slot: Day['slots'][number] } | null>(null)

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="grid gap-5">
        <label className="field">
          <span>Your first name</span>
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={24} placeholder="Ada" autoComplete="off" />
        </label>
        <SlotPicker days={days} onPick={(day, slot) => setPicked({ day, slot })} />
      </div>
      <div className="printer min-w-0">
        <div className="slit" aria-hidden />
        <div className="feed" aria-live="polite">
          {picked ? (
            <Band
              key={picked.slot.iso}
              look="printing"
              code={picked.slot.iso.replace(/\D/g, '') + place.replace(/\W/g, '')}
              day={`${picked.day.weekday} ${picked.day.date}`}
              time={picked.slot.label}
              person={name.trim() || 'Ada'}
              place={place}
            />
          ) : (
            <p className="idle">Choose a time to print your band.</p>
          )}
        </div>
        <p className="mt-6">
          This is a try-out. <Link href="/explore" className="font-bold underline underline-offset-4">Find your hospital</Link> to book for real.
        </p>
      </div>
    </div>
  )
}
