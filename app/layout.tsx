import type { Metadata, Viewport } from 'next'
import { Anybody, Atkinson_Hyperlegible_Next } from 'next/font/google'
import { ReactNode } from 'react'
import './globals.css'

const display = Anybody({ subsets: ['latin'], axes: ['wdth'], variable: '--font-anybody' })
// Drawn by the Braille Institute for people with low vision.
const text = Atkinson_Hyperlegible_Next({ subsets: ['latin', 'latin-ext'], variable: '--font-atkinson', adjustFontFallback: false })

export const metadata: Metadata = {
  title: { default: 'Healthify: know the fee before the queue', template: '%s | Healthify' },
  description: 'Find a hospital in Lagos by department, fee and cover, then choose a time for your visit.',
}

export const viewport: Viewport = { themeColor: '#b9d3ee' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-NG" className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  )
}
