'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import type { FormState } from '@/app/actions/auth'
import { currentUser, keepUser } from '@/lib/user'
import { db } from '@/utils/db'

/** The form says which way to go, so tapping twice cannot undo what was asked. */
export async function setSaved(_: FormState, form: FormData): Promise<FormState> {
  const hospitalId = Number(form.get('hospitalId'))
  if (!Number.isInteger(hospitalId) || hospitalId < 1) return { error: 'Choose a hospital first.' }
  const user = await currentUser()
  if (!user) redirect(`/login?next=${encodeURIComponent(`/explore/${hospitalId}`)}`)
  const key = { userId: user.id, hospitalId }
  try {
    if (form.get('keep') === 'yes') {
      await keepUser(user)
      await db.savedHospital.upsert({ where: { userId_hospitalId: key }, update: {}, create: key })
    } else {
      await db.savedHospital.deleteMany({ where: key })
    }
  } catch (reason) {
    console.error('A saved hospital was not changed', reason)
    return { error: 'Not saved. Try again.' }
  }
  revalidatePath('/', 'layout')
  return {}
}
