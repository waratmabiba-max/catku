import Link from 'next/link'
import { LogOut, ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { logout } from './login/actions'
import { MonthNav } from '@/components/month-nav'
import { TransactionRow } from '@/components/transaction-row'
import { geser, validBulan } from '@/lib/bulan'
import { rupiah, sapaan } from '@/lib/format'

const WARNA = ['#0f4c3a', '#e8a317', '#2a9d8f', '#c2412d', '#4a6fa5']
const WARNA_LAINNYA = '#9aa8a1'

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ bulan?: string }>
}) {
  const { bulan: bulanParam } = await searchParams
  const bulan = validBulan(bulanParam)
  const awal = `${bulan}-01`
  const akhir = `${geser(bulan, 1)}-01`

  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getClaims()
  const userId = auth?.claims.sub ?? ''

  const [{ data: saldo }, { data: transaksi }, { data: categories }, { data: accounts }, { data: profiles }] =
    await Promise.all([
      supabase.from('account_balances').select('*'),
      supabase
        .from('transactions')
        .select('*')
        .gte('tanggal', awal)
        .lt('tanggal', akhir)
        .order('tanggal', { ascending: false })
        .order('created_at', { ascending: false }),
      supabase.from('categories').select('id, nama'),
      supabase.from('accounts').select('id, nama'),
      supabase.from('profiles').select('id, nama'),
    ])

  const rows = transaksi ?? []
  const namaKategori = new Map(categories?.map((c) => [c.id, c.nama]))
  const namaRekening = new Map(accounts?.map((a) => [a.id, a.nama]))
  const namaOrang = new Map(profiles?.map((p) => [p.id, p.nama]))
  const namaSaya = namaOrang.get(userId)

  // Ringkasan bulan terpilih (transfer tidak dihitung)
  let pemasukan = 0
  let pengeluaran = 0
  const perKategori = new Map<string, number>()

  for (const t of rows) {
    if (t.tipe === 'transfer') continue
    const jumlah = Number(t.jumlah)
    if (t.tipe === 'income') {
      pemasukan += jumlah
    } else {
      pengeluaran += jumlah
      const key = t.category_id ?? 'none'
      perKategori.set(key, (perKategori.get(key) ?? 0) + jumlah)
    }
  }

  const rincian = [...perKategori.entries()]
    .map(([id, total]) => ({
      nama: id === 'none' ? 'Tanpa kategori' : (namaKategori.get(id) ?? '-'),
      total,
    }))
    .sort((a, b) => b.total - a.total)

  const top = rincian.slice(0, 5)
  const sisa = rincian.slice(5).reduce((s, r) => s + r.total, 0)
  const segmen = sisa > 0 ? [...top, { nama: 'Lainnya', total: sisa }] : top
  const warnaSegmen = (nama: string, i: number) =>
    nama === 'Lainnya' ? WARNA_LAINNYA : WARNA[i]

  const selisih = pemasukan - pengeluaran
  const totalSaldo = saldo?.reduce((s, a) => s + Number(a.saldo ?? 0), 0) ?? 0
  const terbaru = rows.slice(0, 5)

  return (
    <main className="space-y-6">
      <header className="flex items-center justify-between px-4 pt-6">
        <div>
          <p className="text-sm text-muted-foreground">{sapaan()}</p>
          <h1 className="text-xl font-bold">{namaSaya ?? 'Catatan Keuangan'}</h1>
        </div>
        <form action={logout}>
          <button
            aria-label="Keluar"
            className="grid size-10 place-items-center rounded-full bg-card ring-1 ring-border"
          >
            <LogOut className="size-5" />
          </button>
        </form>
      </header>

      {/* Panel saldo */}
      <section className="mx-4 rounded-3xl bg-pine p-5 text-white">
        <p className="text-sm text-white/70">Total saldo</p>
        <p className="mt-1 text-4xl font-bold tracking-tight tabular-nums">
          {rupiah(totalSaldo)}
        </p>
        <div className="-mx-5 mt-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {saldo?.map((a) => (
            <div key={a.id} className="min-w-32 shrink-0 rounded-2xl bg-white/10 px-3 py-2.5">
              <p className="text-xs text-white/70">{a.nama}</p>
              <p className="text-sm font-semibold tabular-nums">{rupiah(a.saldo)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Ringkasan bulan */}
      <section className="space-y-3 px-4">
        <MonthNav bulan={bulan} basePath="/" />

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="grid size-7 place-items-center rounded-full bg-income/10 text-income">
                <ArrowDownLeft className="size-4" />
              </span>
              Pemasukan
            </div>
            <p className="mt-2 text-lg font-bold tabular-nums">{rupiah(pemasukan)}</p>
          </div>
          <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="grid size-7 place-items-center rounded-full bg-expense/10 text-expense">
                <ArrowUpRight className="size-4" />
              </span>
              Pengeluaran
            </div>
            <p className="mt-2 text-lg font-bold tabular-nums">{rupiah(pengeluaran)}</p>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl bg-card px-4 py-3 ring-1 ring-border">
          <span className="text-sm text-muted-foreground">Selisih bulan ini</span>
          <span
            className={`font-bold tabular-nums ${selisih < 0 ? 'text-expense' : 'text-income'}`}
          >
            {selisih > 0 ? '+' : ''}
            {rupiah(selisih)}
          </span>
        </div>
      </section>

      {/* Pengeluaran per kategori */}
      <section className="space-y-3 px-4">
        <h2 className="font-semibold">Pengeluaran per kategori</h2>

        {segmen.length === 0 ? (
          <p className="rounded-2xl bg-card p-4 text-sm text-muted-foreground ring-1 ring-border">
            Belum ada pengeluaran bulan ini.
          </p>
        ) : (
          <div className="space-y-4 rounded-2xl bg-card p-4 ring-1 ring-border">
            <div className="flex h-3 gap-0.5 overflow-hidden rounded-full">
              {segmen.map((s, i) => (
                <div
                  key={s.nama}
                  style={{
                    width: `${(s.total / pengeluaran) * 100}%`,
                    backgroundColor: warnaSegmen(s.nama, i),
                  }}
                />
              ))}
            </div>
            <ul className="space-y-2.5">
              {segmen.map((s, i) => (
                <li key={s.nama} className="flex items-center gap-3 text-sm">
                  <span
                    className="size-3 shrink-0 rounded-full"
                    style={{ backgroundColor: warnaSegmen(s.nama, i) }}
                  />
                  <span className="flex-1 truncate">{s.nama}</span>
                  <span className="font-semibold tabular-nums">{rupiah(s.total)}</span>
                  <span className="w-10 text-right text-muted-foreground tabular-nums">
                    {Math.round((s.total / pengeluaran) * 100)}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Transaksi terbaru */}
      <section className="space-y-3 px-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Transaksi terbaru</h2>
          <Link href={`/transaksi?bulan=${bulan}`} className="text-sm font-medium text-pine">
            Lihat semua
          </Link>
        </div>

        {terbaru.length === 0 ? (
          <Link
            href="/transaksi/baru"
            className="block rounded-2xl bg-card p-4 text-sm ring-1 ring-border"
          >
            Belum ada transaksi bulan ini. Catat transaksi pertama.
          </Link>
        ) : (
          <ul className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-border">
            {terbaru.map((t) => (
              <TransactionRow
                key={t.id}
                t={t}
                rekening={namaRekening}
                kategori={namaKategori}
                orang={namaOrang}
                tampilTanggal
              />
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
