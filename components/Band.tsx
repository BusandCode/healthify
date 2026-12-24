import { ReactNode } from 'react'

/** Bars worked out from the visit's own number, so no two bands look the same. */
const Bars = ({ code }: { code: string }) => {
  let x = 0
  const bars = [...code.replace(/-/g, '').slice(0, 22)].map((letter, index) => {
    const width = 1 + (letter.charCodeAt(0) % 4)
    const bar = <rect key={index} x={x} width={width} height="36" />
    x += width + 1 + ((letter.charCodeAt(0) + index) % 3)
    return bar
  })
  return (
    <svg className="bars" viewBox={`0 0 ${x} 36`} preserveAspectRatio="none" aria-hidden>
      {bars}
    </svg>
  )
}

export function Band({ code, day, time, place, person, look = '', children }: { code: string; day: string; time: string; place: string; person?: string; look?: string; children?: ReactNode }) {
  return (
    <div className={`band ${look}`}>
      <div className="strap" aria-hidden />
      <div className="info">
        <div className="min-w-0">
          <p className="when">
            {day}, {time}
          </p>
          <p>
            {person && <strong>{person}, </strong>}
            {place}
          </p>
          {children}
        </div>
        <Bars code={code} />
      </div>
      <div className="clasp" aria-hidden />
    </div>
  )
}
