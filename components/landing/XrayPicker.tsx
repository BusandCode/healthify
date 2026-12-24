'use client'

import Link from 'next/link'
import { PointerEvent, useState } from 'react'
import { departments, departmentTitle } from '@/lib/departments'
import { Outline, Skeleton } from './Skeleton'

const heart = 'M151 178C158 168 178 172 175 190C172 206 160 214 151 220C146 210 138 196 142 184C144 178 148 176 151 178Z'

/** What lights up for each department. */
const Organ = ({ name }: { name: string }) => {
  if (name === 'Neurology')
    return <path d="M149 26C132 24 122 38 124 52C128 60 140 58 149 60ZM151 26C168 24 178 38 176 52C172 60 160 58 151 60ZM132 36C138 40 136 46 142 48M168 36C162 40 164 46 158 48" />
  if (name === 'Cardiology') return <path className="heart" d={heart} />
  if (name === 'General Medicine') return <path d="M146 226C150 240 144 246 134 250C120 256 122 280 140 282C160 284 170 268 164 252C160 242 156 238 154 226Z" />
  if (name === 'Radiography') return <ellipse cx="264" cy="360" rx="25" ry="36" className="ring" />
  if (name === 'Orthopedics') return <circle cx="181" cy="463" r="25" className="ring" />
  if (name === 'Dermatology') return [[222, 190, 5], [229, 204, 4], [221, 211, 6], [231, 220, 4], [225, 228, 3]].map(([x, y, r]) => <circle key={y} cx={x} cy={y} r={r} />)
  return null
}

export function XrayPicker() {
  const [picked, setPicked] = useState(1)
  const [beam, setBeam] = useState<number | null>(null)
  const area = departments[picked]
  const child = area.name === 'Pediatrician'
  const at = beam ?? area.y

  const move = (event: PointerEvent<SVGSVGElement>) => {
    if (event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    setBeam(Math.max(0, Math.min(640, ((event.clientY - box.top) / box.height) * 640)))
  }

  return (
    <div className="xray">
      <fieldset className="parts">
        <legend className="sr-only">Choose where it hurts</legend>
        {departments.map((item, index) => (
          <label key={item.name}>
            <input type="radio" name="part" checked={index === picked} onChange={() => { setPicked(index); setBeam(null) }} />
            <span>{item.label}</span>
          </label>
        ))}
      </fieldset>

      <div className={`film ${child ? 'child' : ''}`}>
        <svg viewBox="0 0 300 640" onPointerMove={move} onPointerLeave={() => setBeam(null)} aria-hidden style={{ '--at': `${at}px` }}>
          <defs>
            <linearGradient id="window" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset=".22" stopColor="#fff" />
              <stop offset=".78" stopColor="#fff" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <mask id="beam" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="640">
              <rect className="moves" x="0" y="-115" width="300" height="230" fill="url(#window)" />
            </mask>
          </defs>
          <g className="flesh"><Outline /></g>
          <g className="bones dim"><Skeleton /></g>
          <g className="bones" mask="url(#beam)"><Skeleton /></g>
          <g key={area.name} className="organ"><Organ name={area.name} /></g>
          <rect className="moves bar" x="0" y="-1.5" width="300" height="3" />
        </svg>
      </div>

      <div className="answer" aria-live="polite">
        <h3>{departmentTitle(area.name)}</h3>
        <p>{area.helps}.</p>
        <Link href={`/explore?department=${encodeURIComponent(area.name)}`} className="btn red">
          See hospitals and fees
        </Link>
        <p className="warn">
          Crushing chest pain, trouble breathing, heavy bleeding or sudden weakness on one side? Don’t book. Call <a href="tel:112">112</a>.
        </p>
      </div>
    </div>
  )
}
