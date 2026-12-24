'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import type { Prisma } from '@prisma/client'
import type { FormState } from '@/app/actions/auth'
import { readSlot } from '@/lib/slots'
import { currentUser, keepUser } from '@/lib/user'
import { db } from '@/utils/db'

const MOST_VISITS = 10
const NOT_SAVED = 'Nothing was saved. Check your connection and try again.'

const idFrom = (form: FormData, name: string) => {
  const value = form.get(name)
  return typeof value === 'string' ? value.slice(0, 60) : ''
}

/** One change at a time for each person, so two quick taps cannot book the same hour twice. */
const oneAtATime = <T>(userId: string, work: (tx: Prisma.TransactionClient) => Promise<T>) =>
  db.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT 1 FROM "User" WHERE id = ${userId} FOR UPDATE`
    return work(tx)
  })

const isBusy = async (tx: Prisma.TransactionClient, userId: string, dateTime: Date) =>
  (await tx.booking.count({ where: { userId, dateTime, status: 'upcoming' } })) > 0

export async function bookVisit(_: FormState, form: FormData): Promise<FormState> {
  const hospitalId = Number(idFrom(form, 'hospitalId'))
  if (!Number.isInteger(hospitalId) || hospitalId < 1) return { error: 'Choose a hospital first.' }
  const user = await currentUser()
  if (!user) redirect(`/login?next=${encodeURIComponent(`/explore/${hospitalId}`)}`)
  const dateTime = readSlot(form.get('slot'))
  if (!dateTime) return { error: 'Choose a day and a time.' }

  let result: { id: string } | { error: string }
  try {
    await keepUser(user)
    result = await oneAtATime(user.id, async (tx) => {
      if (!(await tx.hospital.findUnique({ where: { id: hospitalId } }))) return { error: 'That hospital is no longer listed.' }
      if (await isBusy(tx, user.id, dateTime)) return { error: 'You already have a visit at that time. Pick another.' }
      const coming = await tx.booking.count({ where: { userId: user.id, status: 'upcoming', dateTime: { gt: new Date() } } })
      if (coming >= MOST_VISITS) return { error: `You have ${MOST_VISITS} visits coming up. Cancel one before you add another.` }
      return tx.booking.create({ data: { userId: user.id, hospitalId, dateTime }, select: { id: true } })
    })
  } catch (reason) {
    console.error('A visit was not booked', reason)
    return { error: NOT_SAVED }
  }
  if ('error' in result) return result
  revalidatePath('/dashboard', 'layout')
  redirect(`/dashboard/bookings?new=${result.id}`)
}

export async function moveVisit(_: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser()
  if (!user) redirect('/login?next=/dashboard/bookings')
  const dateTime = readSlot(form.get('slot'))
  if (!dateTime) return { error: 'Choose a day and a time.' }
  try {
    const error = await oneAtATime(user.id, async (tx) => {
      if (await isBusy(tx, user.id, dateTime)) return 'You already have a visit at that time. Pick another.'
      const { count } = await tx.booking.updateMany({
        where: { id: idFrom(form, 'visitId'), userId: user.id, status: 'upcoming', dateTime: { gt: new Date() } },
        data: { dateTime },
      })
      return count === 0 ? 'That visit can no longer be moved.' : null
    })
    if (error) return { error }
  } catch (reason) {
    console.error('A visit was not moved', reason)
    return { error: NOT_SAVED }
  }
  revalidatePath('/dashboard', 'layout')
  return { done: 'Moved.' }
}

export async function cancelVisit(_: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser()
  if (!user) redirect('/login?next=/dashboard/bookings')
  try {
    const { count } = await db.booking.updateMany({
      where: { id: idFrom(form, 'visitId'), userId: user.id, status: 'upcoming', dateTime: { gt: new Date() } },
      data: { status: 'cancelled' },
    })
    if (count === 0) return { error: 'That visit can no longer be cancelled.' }
  } catch (reason) {
    console.error('A visit was not cancelled', reason)
    return { error: NOT_SAVED }
  }
  revalidatePath('/dashboard', 'layout')
  return { done: 'Cancelled.' }
}
