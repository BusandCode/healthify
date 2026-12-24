'use server'

import { revalidatePath } from 'next/cache'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { currentUser, keepUser, safeNext } from '@/lib/user'
import { createClient } from '@/utils/supabase/server'

export type FormState = { error?: string; done?: string }

const field = (form: FormData, name: string, max = 200) => {
  const value = form.get(name)
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}
const secret = (form: FormData, name: string) => {
  const value = form.get(name)
  return typeof value === 'string' ? value : ''
}

const MIN_PASSWORD = 8
const looksLikeEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)

/** Plain words for what Supabase reports. */
const explain = ({ code, message, status }: { code?: string; message: string; status?: number }) => {
  if (code === 'invalid_credentials' || /invalid login/i.test(message)) return 'That email and password do not match. Check both and try again.'
  if (code === 'email_not_confirmed' || /not confirmed/i.test(message)) return 'Open the link we sent to your email first, then sign in.'
  if (code === 'weak_password') return 'That password is too easy to guess. Try a longer one.'
  if (code === 'same_password') return 'That is already your password. Choose a new one.'
  if (code === 'user_already_exists' || /already registered/i.test(message)) return 'There is already an account with this email. Sign in instead.'
  if (status === 429) return 'Too many tries. Wait a few minutes, then try again.'
  return 'Sign-in is not answering right now. Try again in a minute.'
}

const callbackFor = async (next: string) => {
  const list = await headers()
  const host = list.get('x-forwarded-host') ?? list.get('host')
  const origin = list.get('origin') ?? `${list.get('x-forwarded-proto') ?? 'https'}://${host}`
  return `${origin}/auth/callback?next=${encodeURIComponent(next)}`
}

export async function signUp(_: FormState, form: FormData): Promise<FormState> {
  const email = field(form, 'email').toLowerCase()
  const password = secret(form, 'password')
  const firstName = field(form, 'firstName', 60)
  const lastName = field(form, 'lastName', 60)
  const next = safeNext(form.get('next'))

  if (!firstName || !lastName) return { error: 'Enter your first and last name.' }
  if (!looksLikeEmail(email)) return { error: 'Enter your email, like ada@example.com.' }
  if (password.length < MIN_PASSWORD) return { error: `Use at least ${MIN_PASSWORD} characters for your password.` }

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { first_name: firstName, last_name: lastName }, emailRedirectTo: await callbackFor(next) },
  })
  if (error) return { error: explain(error) }
  if (!data.session) return { done: `We sent a link to ${email}. Open it to finish. If you already have an account, sign in instead.` }

  revalidatePath('/', 'layout')
  redirect(next)
}

export async function signIn(_: FormState, form: FormData): Promise<FormState> {
  const email = field(form, 'email').toLowerCase()
  const password = secret(form, 'password')
  if (!looksLikeEmail(email) || !password) return { error: 'Enter your email and password.' }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) return { error: explain(error) }

  revalidatePath('/', 'layout')
  redirect(safeNext(form.get('next')))
}

export async function signInWithGoogle(_: FormState, form: FormData): Promise<FormState> {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: await callbackFor(safeNext(form.get('next'))) },
  })
  if (error || !data.url) return { error: 'Google sign-in did not open. Use your email instead.' }
  redirect(data.url)
}

export async function sendResetLink(_: FormState, form: FormData): Promise<FormState> {
  const email = field(form, 'email').toLowerCase()
  if (!looksLikeEmail(email)) return { error: 'Enter your email, like ada@example.com.' }

  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: await callbackFor('/reset-password') })
  if (error) return { error: explain(error) }
  // The same answer either way, so nobody can test which emails have accounts.
  return { done: `If ${email} has an account, a link is on its way. Check your spam folder too.` }
}

export async function changePassword(_: FormState, form: FormData): Promise<FormState> {
  const password = secret(form, 'password')
  if (password.length < MIN_PASSWORD) return { error: `Use at least ${MIN_PASSWORD} characters for your password.` }
  if (password !== secret(form, 'again')) return { error: 'The two passwords are not the same.' }

  const supabase = await createClient()
  if (!(await currentUser())) return { error: 'This link has expired. Ask for a new one.' }
  const { error } = await supabase.auth.updateUser({ password })
  if (error) return { error: explain(error) }
  redirect('/dashboard/profile?changed=password')
}

export async function updateName(_: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser()
  if (!user) redirect('/login?next=/dashboard/profile')
  const firstName = field(form, 'firstName', 60)
  const lastName = field(form, 'lastName', 60)
  if (!firstName || !lastName) return { error: 'Enter your first and last name.' }

  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({ data: { first_name: firstName, last_name: lastName } })
  if (error) return { error: 'Your name was not saved. Try again.' }
  try {
    await keepUser({ ...user, firstName, lastName })
  } catch (reason) {
    console.error('The name was saved to the account but not to the database', reason)
    return { error: 'Your name was not saved everywhere. Try again.' }
  }
  revalidatePath('/', 'layout')
  return { done: 'Saved.' }
}

export async function signOut() {
  const supabase = await createClient()
  const { error } = await supabase.auth.signOut({ scope: 'local' })
  if (error) console.error('Sign out reported a problem', error.message)
  revalidatePath('/', 'layout')
  redirect('/')
}
