import type { Metadata } from 'next'
import { changePassword } from '@/app/actions/auth'
import { ActionForm } from '@/components/forms'
import { Gate } from '@/components/Gate'
import { requireUser } from '@/lib/user'

export const metadata: Metadata = { title: 'Choose a new password' }

export default async function ResetPasswordPage() {
  await requireUser('/reset-password')
  return (
    <Gate title="Choose a new password">
      <ActionForm action={changePassword} submit="Save password" className="grid gap-5" button="red">
        <label className="field">
          <span>New password, 8 characters or more</span>
          <input name="password" type="password" autoComplete="new-password" minLength={8} required />
        </label>
        <label className="field">
          <span>The same password again</span>
          <input name="again" type="password" autoComplete="new-password" minLength={8} required />
        </label>
      </ActionForm>
    </Gate>
  )
}
