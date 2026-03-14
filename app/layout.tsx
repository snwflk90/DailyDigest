import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Arch · Daily Digest',
  description: 'A curated daily feed of architecture, interior, and sustainable design articles.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
