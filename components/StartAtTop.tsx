'use client'

import { useEffect } from 'react'

/** After booking, phones stay where the button was. This shows the message at the top. */
export function StartAtTop() {
  useEffect(() => window.scrollTo(0, 0), [])
  return null
}
