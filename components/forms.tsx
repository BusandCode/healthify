'use client'

import { Heart } from 'lucide-react'
import { FormEvent, ReactNode, startTransition, useActionState } from 'react'
import type { FormState } from '@/app/actions/auth'
import { setSaved } from '@/app/actions/saved'

type Action = (state: FormState, form: FormData) => Promise<FormState>

export function Message({ state }: { state: FormState }) {
  if (state.error) return <p role="alert" className="note bad">{state.error}</p>
  if (state.done) return <p role="status" className="note good">{state.done}</p>
  return null
}

/** A form that shows what its action answers, right under the fields. */
export function ActionForm({ action, children, submit, className = '', button = '' }: { action: Action; children?: ReactNode; submit: ReactNode; className?: string; button?: string }) {
  const [state, run, pending] = useActionState(action, {})
  // Sent by hand so the fields keep what was typed when something needs fixing.
  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    startTransition(() => run(form))
  }
  return (
    <form action={run} onSubmit={send} className={className}>
      {children}
      <Message state={state} />
      <button className={`btn ${button}`} disabled={pending} aria-busy={pending}>
        {pending ? 'One moment…' : submit}
      </button>
    </form>
  )
}

export function SaveButton({ hospitalId, name, saved }: { hospitalId: number; name: string; saved: boolean }) {
  const [state, run, pending] = useActionState(setSaved, {})
  return (
    <form action={run} className="save">
      <input type="hidden" name="hospitalId" value={hospitalId} />
      <input type="hidden" name="keep" value={saved ? 'no' : 'yes'} />
      <button className="icon-btn" aria-pressed={saved} disabled={pending} aria-label={`Save ${name}`}>
        <Heart size={21} aria-hidden />
      </button>
      {state.error && <span role="alert" className="sr-only">{state.error}</span>}
    </form>
  )
}
