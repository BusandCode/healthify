'use client'

import { useLinkStatus } from 'next/link'

/** A small heartbeat on the link just tapped, while its page is on the way. */
export function LinkBeat() {
  const { pending } = useLinkStatus()
  return pending ? <span className="link-beat" role="status" aria-label="Loading" /> : null
}
