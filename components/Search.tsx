'use client'

import { useRouter } from 'next/navigation'
import { FormEvent, useEffect, useRef, useTransition } from 'react'
import { covers, departments, departmentTitle } from '@/lib/departments'
import type { Search as Values } from '@/lib/hospitals'

const fees = [5000, 8000, 10000, 20000]

/** Only what was filled in, in the same order every time. */
const addressOf = (fields: [string, unknown][]) => {
  const query = new URLSearchParams()
  fields.forEach(([name, value]) => String(value ?? '').trim() && query.set(name, String(value).trim()))
  return query.toString()
}

/** Searches as you choose. Without JavaScript it is still an ordinary form. */
export function Search({ values }: { values: Values }) {
  const router = useRouter()
  const [busy, start] = useTransition()
  const form = useRef<HTMLFormElement>(null)
  const now = addressOf(Object.entries(values))
  const latest = useRef(now)

  // Someone may arrive here again through a link. Our own searches must not touch what is being typed.
  useEffect(() => {
    if (busy || now === latest.current) return
    latest.current = now
    const filled = new URLSearchParams(now)
    for (const field of form.current?.elements ?? []) {
      if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement) field.value = filled.get(field.name) ?? ''
    }
  }, [busy, now])

  const go = (from: HTMLFormElement) => {
    latest.current = addressOf([...new FormData(from)])
    start(() => router.replace(`/explore?${latest.current}`, { scroll: false }))
  }
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    go(event.currentTarget)
  }

  return (
    <form ref={form} action="/explore" onSubmit={submit} onChange={(event) => event.target instanceof HTMLSelectElement && go(event.currentTarget)} aria-busy={busy} className="grid gap-4 rounded-3xl bg-(--ceil) p-5 sm:p-7">
      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="field">
          <span>Hospital or area</span>
          <input name="q" type="search" defaultValue={values.q} placeholder="Ikeja" maxLength={80} />
        </label>
        <button className="btn red">{busy ? 'Searching…' : 'Search'}</button>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <label className="field">
          <span>Department</span>
          <select name="department" defaultValue={values.department}>
            <option value="">Any</option>
            {departments.map((item) => (
              <option key={item.name} value={item.name}>
                {departmentTitle(item.name)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Paying with</span>
          <select name="cover" defaultValue={values.cover}>
            <option value="">Anything</option>
            {covers.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Fee up to</span>
          <select name="most" defaultValue={values.most ?? ''}>
            <option value="">Any fee</option>
            {fees.map((fee) => (
              <option key={fee} value={fee}>
                ₦{fee.toLocaleString('en-NG')}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Order</span>
          <select name="sort" defaultValue={values.sort}>
            <option value="fee">Lowest fee</option>
            <option value="name">A to Z</option>
          </select>
        </label>
      </div>
    </form>
  )
}
