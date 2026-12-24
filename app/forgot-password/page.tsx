import type { Metadata } from 'next'
import Link from 'next/link'
import { sendResetLink } from '@/app/actions/auth'
import { ActionForm } from '@/components/forms'
import { Gate } from '@/components/Gate'

export const metadata: Metadata = { title: 'Forgot your password' }

export default function ForgotPasswordPage() {
  return (
    <Gate title="Forgot your password?">
      <p>Enter your email. We will send you a link to choose a new one.</p>
      <ActionForm action={sendResetLink} submit="Send the link" className="grid gap-5" button="red">
        <label className="field">
          <span>Email</span>
          <input name="email" type="email" autoComplete="email" required />
        </label>
      </ActionForm>
      <Link href="/login" className="font-bold underline underline-offset-4">
        Back to sign in
      </Link>
    </Gate>
  )
}
