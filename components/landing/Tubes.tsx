'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { covers, naira } from '@/lib/departments'

export type Tube = { id: number; name: string; fee: number; covers: string[] }

// The cap colours laboratories use, each with the look of what is inside.
const kinds = [
  { cap: '#7a5bb0', fluid: '#a8142c' },
  { cap: '#e0a526', fluid: '#e9bd55' },
  { cap: '#3f8f5f', fluid: '#b81a33' },
  { cap: '#4f9bd1', fluid: '#edd08a' },
  { cap: '#c5273c', fluid: '#8f1026' },
  { cap: '#8a96a0', fluid: '#d9a441' },
]

export function Tubes({ hospitals }: { hospitals: Tube[] }) {
  const [cover, setCover] = useState('')
  const [tilt, setTilt] = useState(0)
  const rack = useRef<HTMLUListElement>(null)
  const [poured, setPoured] = useState(false)
  const top = Math.max(...hospitals.map((item) => item.fee))

  useEffect(() => {
    if (!rack.current) return
    const watcher = new IntersectionObserver(([entry]) => entry.isIntersecting && setPoured(true), { threshold: 0.35 })
    watcher.observe(rack.current)
    return () => watcher.disconnect()
  }, [])

  return (
    <div>
      <fieldset className="mb-10 flex flex-wrap items-center gap-2">
        <legend className="mb-2 font-bold">I am paying with</legend>
        {['', ...covers].map((name) => (
          <label key={name} className="pick">
            <input type="radio" name="tube-cover" checked={cover === name} onChange={() => setCover(name)} />
            <span>{name || 'Anything'}</span>
          </label>
        ))}
      </fieldset>
      <ul
        ref={rack}
        className={`rack ${poured ? 'poured' : ''}`}
        style={{ '--tilt': `${tilt}deg` }}
        onPointerMove={(event) => setTilt(Math.max(-9, Math.min(9, event.movementX * 0.9)))}
        onPointerLeave={() => setTilt(0)}
      >
        {hospitals.map((item, index) => {
          const kind = kinds[index % kinds.length]
          const out = cover !== '' && !item.covers.includes(cover)
          return (
            <li key={item.id} className={out ? 'out' : ''} style={{ '--cap': kind.cap, '--fluid': kind.fluid, '--full': `${Math.round((item.fee / top) * 82)}%`, '--turn': index }}>
              <Link href={`/explore/${item.id}`}>
                <strong>{naira(item.fee)}</strong>
                <span className="tube" aria-hidden>
                  <i className="liquid" />
                </span>
                <span className="name">{item.name}</span>
                {out && <span className="sr-only">does not take {cover}</span>}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
