'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { House, PiggyBank, Plus, ReceiptText, UserRound } from 'lucide-react'

export function BottomNav() {
  const pathname = usePathname()

  // Sembunyi di halaman login dan halaman form (punya tombol simpan sendiri)
  if (
    pathname.startsWith('/login') ||
    pathname === '/transaksi/baru' ||
    pathname.endsWith('/edit') ||
    pathname.startsWith('/anggaran/atur')
  )
    return null

  const itemClass = (aktif: boolean) =>
    `flex h-full flex-col items-center justify-center gap-0.5 text-xs ${
      aktif ? 'font-semibold text-pine' : 'text-muted-foreground'
    }`

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
      <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center">
        <Link href="/" className={itemClass(pathname === '/')}>
          <House className="size-6" />
          Beranda
        </Link>

        <Link href="/transaksi" className={itemClass(pathname.startsWith('/transaksi'))}>
          <ReceiptText className="size-6" />
          Riwayat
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

        <Link href="/anggaran" className={itemClass(pathname.startsWith('/anggaran'))}>
          <PiggyBank className="size-6" />
          Anggaran
        </Link>

        <Link href="/akun" className={itemClass(pathname.startsWith('/akun'))}>
          <UserRound className="size-6" />
          Akun
        </Link>
      </div>
    </nav>
  )
}
