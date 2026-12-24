import { ReactNode } from 'react'
import { BloodStream } from '@/components/landing/BloodStream'
import { Logo } from '@/components/Shell'

/** The frame around every sign-in page. */
export function Gate({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="gate">
      <div className="side">
        <BloodStream centre={0} />
        <Logo />
        <p className="max-w-sm text-xl font-bold">See the fee, choose a time, and keep every visit in one place.</p>
      </div>
      <main>
        <div>
          <h1>{title}</h1>
          {children}
        </div>
      </main>
    </div>
  )
}
