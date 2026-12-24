'use client'

import { CalendarDays, CircleUserRound, Heart, House, Search } from 'lucide-react'
import { LinkBeat } from '@/components/LinkBeat'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const places = [
  { href: '/dashboard', label: 'Home', icon: House },
  { href: '/explore', label: 'Find care', icon: Search },
  { href: '/dashboard/bookings', label: 'Visits', icon: CalendarDays },
  { href: '/dashboard/saved', label: 'Saved', icon: Heart },
  { href: '/dashboard/profile', label: 'Profile', icon: CircleUserRound },
]

const isHere = (path: string, href: string) => path === href || (href === '/explore' && path.startsWith('/explore/'))

export function AppLinks() {
  const path = usePathname()
  return places.map(({ href, label }) => (
    <Link key={href} href={href} aria-current={isHere(path, href) ? 'page' : undefined}>
      {label}
      <LinkBeat />
    </Link>
  ))
}

export function Tabs() {
  const path = usePathname()
  return (
    <nav className="tabs" aria-label="Main">
      {places.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} aria-current={isHere(path, href) ? 'page' : undefined}>
          <Icon size={22} aria-hidden />
          {label}
      <LinkBeat />
        </Link>
      ))}
    </nav>
  )
}
