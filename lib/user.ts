import { redirect } from 'next/navigation'
import { cache } from 'react'
import { db } from '@/utils/db'
import { createClient } from '@/utils/supabase/server'

const nameFrom = (value: unknown) => (typeof value === 'string' ? value.trim().slice(0, 60) : '')

/** The signed-in person as Supabase confirms them, or null. */
export const currentUser = cache(async () => {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user?.email) return null
  const { id, email, user_metadata: details } = data.user
  // Google sends one full name in place of two parts.
  const [given = '', ...rest] = nameFrom(details?.full_name).split(' ')
  return { id, email, firstName: nameFrom(details?.first_name) || given, lastName: nameFrom(details?.last_name) || rest.join(' ') }
})

export type Person = NonNullable<Awaited<ReturnType<typeof currentUser>>>

export const requireUser = async (next: string) => (await currentUser()) ?? redirect(`/login?next=${encodeURIComponent(next)}`)

/** Visits and saved hospitals belong to a row in our own table, so it has to exist first. */
export const keepUser = ({ id, email, firstName, lastName }: Person) =>
  db.user.upsert({ where: { id }, update: { email, firstName, lastName }, create: { id, email, firstName, lastName } })

/** Only a page on this site. Anything else could send people to a stranger's page after they sign in. */
export const safeNext = (value: unknown) =>
  typeof value === 'string' && /^\/(?![/\\])[^\\\s]*$/.test(value) ? value : '/dashboard'
