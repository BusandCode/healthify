import Link from 'next/link'
import { ReactNode } from 'react'
import { AppLinks, Tabs } from '@/components/Nav'
import { currentUser } from '@/lib/user'

export function Logo() {
  return (
    <Link href="/" className="logo">
      <span className="cell" aria-hidden />
      healthify
    </Link>
  )
}

export async function Header({ onCeil = false }: { onCeil?: boolean }) {
  const user = await currentUser()
  return (
    <header className={`top ${onCeil ? 'on-ceil' : ''}`}>
      <div className="wrap">
        <Logo />
        {user && !onCeil ? (
          <nav className="app" aria-label="Main">
            <AppLinks />
          </nav>
        ) : (
          <nav aria-label="Main">
            <Link href="/explore" className="wide">
              Find care
            </Link>
            {user ? (
              <Link href="/dashboard" className="btn small">
                Your visits
              </Link>
            ) : (
              <>
                <Link href="/login">Sign in</Link>
                <Link href="/signup" className="btn small wide">
                  Create account
                </Link>
              </>
            )}
          </nav>
        )}
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="bg-(--ink) text-white">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.3fr_1fr]">
        <div>
          <h2 className="text-[clamp(1.8rem,4vw,2.8rem)]">Is it an emergency? Don’t book. Call.</h2>
          <p className="mt-6 flex flex-wrap gap-3">
            <a className="btn red" href="tel:112">
              112, all of Nigeria
            </a>
            <a className="btn" style={{ boxShadow: 'inset 0 0 0 2px #ffffff80' }} href="tel:767">
              767, Lagos
            </a>
          </p>
        </div>
        <div className="grid content-between gap-6">
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 font-bold underline-offset-4 [&_a:hover]:underline">
            <Link href="/explore">Find care</Link>
            <Link href="/#hurt">Where does it hurt?</Link>
            <Link href="/#questions">Questions</Link>
            <Link href="/dashboard">Your visits</Link>
          </nav>
          <p className="text-[#b9d3ee]">
            Healthify is not a hospital and does not give medical advice. Fees and times are examples until a hospital confirms them.
          </p>
          <p className="text-[#b9d3ee]">© {new Date().getFullYear()} Healthify. Built by BusandCode.</p>
        </div>
      </div>
    </footer>
  )
}

export async function Shell({ children }: { children: ReactNode }) {
  const user = await currentUser()
  return (
    <div className={`flex min-h-svh flex-col ${user ? 'has-tabs' : ''}`}>
      <Header />
      <main className="wrap flex-1 py-8 sm:py-12">{children}</main>
      <Footer />
      {user && <Tabs />}
    </div>
  )
}
