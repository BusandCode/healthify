import type { Metadata } from 'next'
import Link from 'next/link'
import { Gate } from '@/components/Gate'

export const metadata: Metadata = { title: 'That link did not work' }

export default function LinkErrorPage() {
  return (
    <Gate title="That link did not work">
      <p>It may be old, already used, or opened in a different browser from the one you started in.</p>
      <Link href="/login" className="btn red">
        Go to sign in
      </Link>
      <Link href="/forgot-password" className="btn line">
        Send a new password link
      </Link>
    </Gate>
  )
}
