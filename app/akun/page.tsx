import Link from 'next/link'
import { ChevronRight, Download, LogOut, Repeat, Tags, Wallet } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { logout } from '@/app/login/actions'
import { PageHeader } from '@/components/page-header'
import { ThemePicker } from '@/components/theme-picker'

const MENU = [
  { href: '/akun/kategori', label: 'Kategori', ket: 'Tambah dan ubah kategori', icon: Tags },
  { href: '/akun/rekening', label: 'Rekening', ket: 'Kelola rekening dan saldo awal', icon: Wallet },
  { href: '/akun/berulang', label: 'Transaksi berulang', ket: 'Tagihan dan pemasukan rutin', icon: Repeat },
]

export default async function AkunPage() {
  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getClaims()
  const userId = auth?.claims.sub ?? ''

  const { data: profile } = await supabase
    .from('profiles')
    .select('nama')
    .eq('id', userId)
    .single()

  const nama = profile?.nama ?? 'Pengguna'

  return (
    <main>
      <PageHeader title="Akun" />

      <div className="space-y-5 px-4">
        <div className="flex items-center gap-4 rounded-2xl bg-card p-4 ring-1 ring-border">
          <span className="grid size-14 place-items-center rounded-full bg-pine text-xl font-bold text-white">
            {nama.charAt(0).toUpperCase()}
          </span>
          <div>
            <p className="text-lg font-bold">{nama}</p>
            <p className="text-sm text-muted-foreground">Catatan keuangan bersama</p>
          </div>
        </div>

        <section className="space-y-2">
          <h2 className="px-1 text-sm font-semibold text-muted-foreground">Pengaturan</h2>
          <ul className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-border">
            {MENU.map((m) => {
              const Icon = m.icon
              return (
                <li key={m.href}>
                  <Link href={m.href} className="flex items-center gap-3 px-4 py-3.5">
                    <span className="grid size-10 place-items-center rounded-full bg-pine/10 text-pine">
                      <Icon className="size-5" />
                    </span>
                    <span className="flex-1">
                      <span className="block font-semibold">{m.label}</span>
                      <span className="block text-sm text-muted-foreground">{m.ket}</span>
                    </span>
                    <ChevronRight className="size-5 text-muted-foreground" />
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="px-1 text-sm font-semibold text-muted-foreground">Tampilan</h2>
          <ThemePicker />
        </section>

        <section className="space-y-2">
          <h2 className="px-1 text-sm font-semibold text-muted-foreground">Data</h2>
          <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
            <a
              href="/transaksi/ekspor?semua=1"
              download
              className="flex items-center gap-3 px-4 py-3.5"
            >
              <span className="grid size-10 place-items-center rounded-full bg-pine/10 text-pine">
                <Download className="size-5" />
              </span>
              <span className="flex-1">
                <span className="block font-semibold">Unduh semua transaksi</span>
                <span className="block text-sm text-muted-foreground">
                  File CSV untuk cadangan dan laporan
                </span>
              </span>
            </a>
          </div>
        </section>

        <form action={logout}>
          <button className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-input bg-card font-semibold text-expense">
            <LogOut className="size-5" />
            Keluar
          </button>
        </form>
      </div>
    </main>
  )
}
