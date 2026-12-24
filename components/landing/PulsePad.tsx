'use client'

import { useEffect, useRef, useState } from 'react'
import { beatPhase, isStill, setPulse, trace, usePulse, whileSeen } from './pulse'

const NEEDED = 6

/** Tap along with your own heartbeat, and the page takes its rhythm. */
export function PulsePad() {
  const { bpm, mine } = usePulse()
  const canvas = useRef<HTMLCanvasElement>(null)
  const taps = useRef<number[]>([])
  const [count, setCount] = useState(0)

  useEffect(() => {
    const paper = canvas.current
    const pen = paper?.getContext('2d')
    if (!paper || !pen) return
    let heights: number[] = []
    let head = 0
    return whileSeen(paper, (now, passed) => {
      const width = paper.clientWidth
      const height = paper.clientHeight
      const scale = Math.min(window.devicePixelRatio, 2)
      if (paper.width !== Math.round(width * scale)) {
        Object.assign(paper, { width: Math.round(width * scale), height: Math.round(height * scale) })
        // Start with a full trace instead of an empty box.
        heights = Array.from({ length: Math.ceil(width) }, (_, x) => trace((((x / 95) * bpm) / 60) % 1))
      }
      const steps = isStill() ? 0 : Math.max(1, Math.round(passed * 95))
      for (let step = 1; step <= steps; step += 1) {
        head = (head + 1) % heights.length
        heights[head] = trace(beatPhase(now - ((steps - step) / 95) * 1000))
      }
      pen.setTransform(scale, 0, 0, scale, 0, 0)
      pen.clearRect(0, 0, width, height)
      pen.lineWidth = 3
      pen.lineJoin = 'round'
      pen.strokeStyle = '#d41f38'
      pen.beginPath()
      heights.forEach((value, x) => {
        const y = height * 0.72 - value * height * 0.58
        const ahead = (x - head + heights.length) % heights.length
        if (steps > 0 && ahead > 0 && ahead < 26) return
        if (x === 0 || ahead === 26) pen.moveTo(x, y)
        else pen.lineTo(x, y)
      })
      pen.stroke()
      if (steps > 0) {
        pen.fillStyle = '#d41f38'
        pen.beginPath()
        pen.arc(head, height * 0.72 - heights[head] * height * 0.58, 5, 0, 7)
        pen.fill()
      }
    })
  }, [bpm])

  const tap = () => {
    const now = performance.now()
    const last = taps.current.at(-1) ?? 0
    // A gap of over two seconds means they stopped and are starting again.
    taps.current = now - last > 2000 ? [now] : [...taps.current, now].slice(-NEEDED - 2)
    setCount(Math.min(taps.current.length, NEEDED))
    if (taps.current.length >= NEEDED) {
      const each = (now - taps.current[0]) / (taps.current.length - 1)
      setPulse(Math.round(Math.min(180, Math.max(40, 60000 / each))))
    }
  }

  return (
    <div className="pad">
      <canvas ref={canvas} aria-hidden />
      <p aria-live="polite">
        {mine ? (
          <>
            <strong>{bpm}</strong> beats a minute. The page is moving with you.
          </>
        ) : count > 0 ? (
          `Keep going, ${NEEDED - count} more`
        ) : (
          'Rest two fingers on the side of your neck. Tap each time you feel a beat.'
        )}
      </p>
      <button type="button" className="tapper" onPointerDown={tap} onKeyDown={(event) => (event.key === ' ' || event.key === 'Enter') && !event.repeat && tap()}>
        <span className="cell" aria-hidden />
        Tap your pulse
      </button>
      <small>For fun, not a medical reading.</small>
    </div>
  )
}
