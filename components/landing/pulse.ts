'use client'

import { useSyncExternalStore } from 'react'

/** One heartbeat for the whole page. Tapping changes it, and everything follows. */
let state = { bpm: 70, mine: false, start: 0 }
const first = state
const listeners = new Set<() => void>()

export const setPulse = (bpm: number) => {
  state = { bpm, mine: true, start: performance.now() }
  document.documentElement.style.setProperty('--beat', `${(60 / bpm).toFixed(3)}s`)
  listeners.forEach((tell) => tell())
}

export const usePulse = () =>
  useSyncExternalStore(
    (tell) => {
      listeners.add(tell)
      return () => listeners.delete(tell)
    },
    () => state,
    () => first
  )

/** Where we are in the current beat, from 0 to 1. */
export const beatPhase = (now: number) => (((now - state.start) * state.bpm) / 60000) % 1

const bump = (at: number, centre: number, width: number) => Math.exp(-(((at - centre) / width) ** 2))

/** How hard the heart is pushing: the main squeeze, then a softer one. */
export const push = (phase: number) => bump(phase, 0.1, 0.07) + 0.45 * bump(phase, 0.32, 0.08)

/** The height of a heart trace at this point of the beat: P, QRS, then T. */
export const trace = (phase: number) =>
  0.14 * bump(phase, 0.03, 0.025) - 0.14 * bump(phase, 0.095, 0.01) + bump(phase, 0.12, 0.013) - 0.26 * bump(phase, 0.15, 0.012) + 0.26 * bump(phase, 0.36, 0.045)

export const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Runs `draw` on each frame while the element is on screen. With less motion asked for, it draws once. */
export const whileSeen = (element: Element, draw: (now: number, passed: number) => void) => {
  let frame = 0
  let last = 0
  const tick = (now: number) => {
    draw(now, last ? Math.min(0.05, (now - last) / 1000) : 0.016)
    last = now
    if (!isStill()) frame = requestAnimationFrame(tick)
  }
  const watcher = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    last = 0
    if (entry.isIntersecting) frame = requestAnimationFrame(tick)
  })
  watcher.observe(element)
  return () => {
    watcher.disconnect()
    cancelAnimationFrame(frame)
  }
}
