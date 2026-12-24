'use client'

import { useEffect, useState } from 'react'

const IN = 4
const OUT = 6
const ROUNDS = 3

type Point = [number, number]
type Twig = { at: Point; from: number; long: number; carries: number }

// One lung, from the top round the outside. The other is its mirror, with a notch for the heart.
const lung: Point[] = [[358, 62], [392, 60], [428, 92], [462, 148], [488, 218], [504, 296], [510, 372], [498, 430], [452, 408], [404, 398], [356, 414], [338, 398], [336, 330], [346, 280], [342, 220], [334, 160], [338, 100]]
const notched = lung.map(([x, y]): Point => (x < 400 && y > 270 && y < 420 ? [x + 34, y - 6] : [x, y]))

const inside = ([x, y]: Point, edge: Point[]) =>
  edge.reduce((hit, [ax, ay], index) => {
    const [bx, by] = edge[(index + 1) % edge.length]
    return ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !hit : hit
  }, false)

/** Fills a lung with evenly spread air sacs, then joins each one to the nearest airway, as a real lung grows. */
const growLung = (edge: Point[], seed: number) => {
  let roll = seed
  const random = () => (roll = (roll * 16807) % 2147483647) / 2147483647
  const root: Point = [346, 196]
  const gap = (a: Point, b: Point) => Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)
  const sacs: Point[] = []
  for (let y = 60; y < 440; y += 13)
    for (let x = 330; x < 515; x += 13) {
      const sac: Point = [x + random() * 11, y + random() * 11]
      if (inside(sac, edge)) sacs.push(sac)
    }
  sacs.sort((a, b) => gap(a, root) - gap(b, root))
  const twigs: Twig[] = [{ at: root, from: -1, long: 0, carries: 1 }]
  for (const at of sacs) {
    let from = 0
    let best = Infinity
    twigs.forEach((twig, index) => {
      const cost = gap(twig.at, at) + twig.long * 0.55
      if (cost < best) [best, from] = [cost, index]
    })
    twigs.push({ at, from, long: twigs[from].long + gap(twigs[from].at, at), carries: 1 })
  }
  for (let index = twigs.length - 1; index > 0; index -= 1) twigs[twigs[index].from].carries += twigs[index].carries
  return twigs
}

const LEVELS = [2, 4, 8, 16, 32, 64, 400]

const airways = () => {
  const levels = LEVELS.map(() => '')
  let sacs = ''
  const sides = [growLung(lung, 11), growLung(notched, 29)]
  sides.forEach((twigs, side) => {
    const spot = ([x, y]: Point) => `${(side ? x : 600 - x).toFixed(1)} ${y.toFixed(1)}`
    twigs.forEach(({ at, from, carries }) => {
      if (from < 0) return
      levels[LEVELS.findIndex((most) => carries < most)] += `M${spot(twigs[from].at)}L${spot(at)}`
      if (carries === 1) sacs += `M${spot(at)}h.01`
    })
  })
  levels[LEVELS.length - 1] += 'M300 6V128Q300 160 254 196M300 128Q300 160 346 196'
  return { levels, sacs }
}

// Worked out once: the shape never changes.
const { levels, sacs } = airways()

export function Breathe() {
  const [second, setSecond] = useState<number | null>(null)
  const going = second !== null && second < ROUNDS * (IN + OUT)
  const done = second !== null && !going

  useEffect(() => {
    if (!going) return
    const timer = setTimeout(() => setSecond((value) => (value === null ? null : value + 1)), 1000)
    return () => clearTimeout(timer)
  }, [second, going])

  const inRound = (second ?? 0) % (IN + OUT)
  const filling = going && inRound < IN

  return (
    <div className="lungs">
      <svg viewBox="0 0 600 470" aria-hidden className={going ? (filling ? 'in' : 'out') : 'rest'}>
        <g className="tree">
          <path className="air" d={sacs} />
          {levels.map((d, level) => (
            <path key={level} d={d} strokeWidth={[1.1, 1.6, 2.3, 3.4, 5, 7.5, 15][level]} />
          ))}
        </g>
      </svg>
      <div className="grid justify-items-start gap-5">
        <h2>Nervous about going? Breathe here first.</h2>
        <p className="count" aria-live="off">
          {going ? (
            <>
              {filling ? 'Breathe in' : 'Breathe out'} <b>{filling ? IN - inRound : IN + OUT - inRound}</b>
            </>
          ) : done ? (
            'Good. That was three slow breaths.'
          ) : (
            'In for 4, out for 6, three times. It takes half a minute.'
          )}
        </p>
        <button type="button" className="btn" onClick={() => setSecond(going ? null : 0)}>
          {going ? 'Stop' : done ? 'Again' : 'Start breathing'}
        </button>
      </div>
    </div>
  )
}
