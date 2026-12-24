import Link from 'next/link'
import { Shell } from '@/components/Shell'

export default function NotFound() {
  return (
    <Shell>
      <h1>No pulse here</h1>
      <p className="mt-3 mb-6">This page does not exist, or it has moved.</p>
      <Link href="/explore" className="btn red">
        Find care
      </Link>
    </Shell>
  )
}
