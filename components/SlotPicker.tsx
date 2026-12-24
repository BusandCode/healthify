'use client'

import { useState } from 'react'
import type { Day } from '@/lib/slots'

export function SlotPicker({ days, onPick }: { days: Day[]; onPick?: (day: Day, slot: Day['slots'][number]) => void }) {
  const [key, setKey] = useState(days[0].key)
  const day = days.find((item) => item.key === key) ?? days[0]
  return (
    <div className="grid gap-4">
      <fieldset>
        <legend className="mb-1 font-bold">Day</legend>
        <div className="days">
          {days.map((item) => (
            <label key={item.key} className="pick">
              <input type="radio" name="day" value={item.key} checked={item.key === key} onChange={() => setKey(item.key)} />
              <span>
                {item.weekday}
                <br />
                {item.date}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset key={key}>
        <legend className="mb-2 font-bold">Time</legend>
        <div className="times">
          {day.slots.map((slot) => (
            <label key={slot.iso} className="pick">
              <input type="radio" name="slot" value={slot.iso} onChange={() => onPick?.(day, slot)} />
              <span>{slot.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  )
}
