import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { MonthNav } from '@/components/month-nav'
import { PageHeader } from '@/components/page-header'
import { TransactionRow } from '@/components/transaction-row'
import { geser, validBulan } from '@/lib/bulan'
import { labelHari } from '@/lib/format'

export default async function TransaksiPage({
  searchParams,
}: {
  searchParams: Promise<{ bulan?: string }>
}) {
  const { bulan: bulanParam } = await searchParams
  const bulan = validBulan(bulanParam)
  const awal = `${bulan}-01`
  const akhir = `${geser(bulan, 1)}-01`

  const supabase = await createClient()

  const [{ data: transaksi }, { data: accounts }, { data: categories }, { data: profiles }] =
    await Promise.all([
      supabase
        .from('transactions')
        .select('*')
        .gte('tanggal', awal)
        .lt('tanggal', akhir)
        .order('tanggal', { ascending: false })
        .order('created_at', { ascending: false }),
      supabase.from('accounts').select('id, nama'),
      supabase.from('categories').select('id, nama'),
      supabase.from('profiles').select('id, nama'),
    ])

  const namaRekening = new Map(accounts?.map((a) => [a.id, a.nama]))
  const namaKategori = new Map(categories?.map((c) => [c.id, c.nama]))
  const namaOrang = new Map(profiles?.map((p) => [p.id, p.nama]))

  const rows = transaksi ?? []
  const perHari = new Map<string, typeof rows>()
  for (const t of rows) {
    const daftar = perHari.get(t.tanggal)
    if (daftar) daftar.push(t)
    else perHari.set(t.tanggal, [t])
  }

  return (
    <main>
      <PageHeader title="Riwayat" />

      <div className="space-y-5 px-4">
        <MonthNav bulan={bulan} basePath="/transaksi" />

        {rows.length === 0 && (
          <div className="rounded-2xl bg-card p-5 text-center ring-1 ring-border">
            <p className="font-medium">Belum ada transaksi di bulan ini</p>
            <Link
              href="/transaksi/baru"
              className="mt-3 inline-block rounded-full bg-pine px-5 py-2.5 text-sm font-semibold text-white"
            >
              Catat transaksi
            </Link>
          </div>
        )}

        {[...perHari.entries()].map(([tanggal, items]) => (
          <section key={tanggal}>
            <h2 className="px-1 pb-2 text-sm font-semibold text-muted-foreground">
              {labelHari(tanggal)}
            </h2>
            <ul className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-border">
              {items.map((t) => (
                <TransactionRow
                  key={t.id}
                  t={t}
                  rekening={namaRekening}
                  kategori={namaKategori}
                  orang={namaOrang}
                  actions
                />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  )
}
