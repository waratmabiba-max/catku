import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'
import { BottomNav } from '@/components/bottom-nav'

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], display: 'swap' })

export const metadata: Metadata = {
  title: 'Catatan Keuangan',
  description: 'Catatan keuangan bersama untuk rumah tangga',
  icons: {
    icon: '/icon-192.png',
    apple: '/apple-touch-icon.png',
  },
  appleWebApp: {
    capable: true,
    title: 'Keuangan',
    statusBarStyle: 'default',
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0f4c3a',
  viewportFit: 'cover',
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body
        className={`${jakarta.className} min-h-dvh bg-background text-foreground antialiased`}
      >
        <div className="mx-auto min-h-dvh w-full max-w-lg pb-28">{children}</div>
        <BottomNav />
      </body>
    </html>
  )
}
