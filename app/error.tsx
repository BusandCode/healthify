'use client'

import Link from 'next/link'

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="wrap grid min-h-svh content-center justify-items-start gap-5">
      <h1>We can’t load this right now</h1>
      <p>The part that keeps hospitals and visits is not answering. Your saved visits are not affected.</p>
      <div className="flex flex-wrap gap-3">
        <button className="btn red" onClick={reset}>
          Try again
        </button>
        <Link href="/" className="btn line">
          Go to the front page
        </Link>
      </div>
    </main>
  )
}
