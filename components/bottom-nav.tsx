'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { House, Plus, ReceiptText } from 'lucide-react'

export function BottomNav() {
  const pathname = usePathname()

  // Sembunyi di halaman login dan halaman form (punya tombol simpan sendiri)
  if (
    pathname.startsWith('/login') ||
    pathname === '/transaksi/baru' ||
    pathname.endsWith('/edit')
  )
    return null

  const beranda = pathname === '/'
  const riwayat = pathname.startsWith('/transaksi')

  const itemClass = (aktif: boolean) =>
    `flex h-full flex-col items-center justify-center gap-0.5 text-xs ${
      aktif ? 'font-semibold text-pine' : 'text-muted-foreground'
    }`

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="mx-auto grid h-16 max-w-lg grid-cols-3 items-center">
        <Link href="/" className={itemClass(beranda)}>
          <House className="size-6" />
          Beranda
        </Link>

        <div className="flex justify-center">
          <Link
            href="/transaksi/baru"
            aria-label="Tambah transaksi"
            className="-mt-8 grid size-14 place-items-center rounded-full bg-marigold text-pine-deep shadow-lg ring-4 ring-background"
          >
            <Plus className="size-7" strokeWidth={2.5} />
          </Link>
        </div>

        <Link href="/transaksi" className={itemClass(riwayat)}>
          <ReceiptText className="size-6" />
          Riwayat
        </Link>
      </div>
    </nav>
  )
}
