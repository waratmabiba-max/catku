import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { MonthNav } from '@/components/month-nav'
import { geser, validBulan } from '@/lib/bulan'
import { rupiah } from '@/lib/format'

function status(persen: number) {
  if (persen >= 100) return { bar: 'bg-expense', teks: 'text-expense' }
  if (persen >= 80) return { bar: 'bg-marigold', teks: 'text-foreground' }
  return { bar: 'bg-pine', teks: 'text-muted-foreground' }
}

function pesan(pakai: number, batas: number, persen: number) {
  if (pakai > batas) return `Lebih ${rupiah(pakai - batas)} dari anggaran`
  if (persen >= 100) return 'Anggaran habis'
  if (persen >= 80) return `Hampir habis, sisa ${rupiah(batas - pakai)}`
  return `Sisa ${rupiah(batas - pakai)}`
}

export default async function AnggaranPage({
  searchParams,
}: {
  searchParams: Promise<{ bulan?: string }>
}) {
  const { bulan: bulanParam } = await searchParams
  const bulan = validBulan(bulanParam)
  const awal = `${bulan}-01`
  const akhir = `${geser(bulan, 1)}-01`

  const supabase = await createClient()

  const [{ data: categories }, { data: budgets }, { data: transaksi }] = await Promise.all([
    supabase.from('categories').select('id, nama').eq('tipe', 'expense').order('nama'),
    supabase.from('budgets').select('category_id, batas').eq('bulan', awal),
    supabase
      .from('transactions')
      .select('category_id, jumlah')
      .eq('tipe', 'expense')
      .gte('tanggal', awal)
      .lt('tanggal', akhir),
  ])

  // Total pengeluaran per kategori bulan ini
  const terpakai = new Map<string, number>()
  let tanpaKategori = 0
  for (const t of transaksi ?? []) {
    const jumlah = Number(t.jumlah)
    if (!t.category_id) tanpaKategori += jumlah
    else terpakai.set(t.category_id, (terpakai.get(t.category_id) ?? 0) + jumlah)
  }

  const batasMap = new Map(budgets?.map((b) => [b.category_id, Number(b.batas)] as const))

  const dianggarkan = (categories ?? [])
    .filter((c) => batasMap.has(c.id))
    .map((c) => {
      const batas = batasMap.get(c.id) ?? 0
      const pakai = terpakai.get(c.id) ?? 0
      return {
        id: c.id,
        nama: c.nama,
        batas,
        pakai,
        persen: batas > 0 ? (pakai / batas) * 100 : 0,
      }
    })
    .sort((a, b) => b.persen - a.persen)

  const tanpaAnggaran = (categories ?? [])
    .filter((c) => !batasMap.has(c.id) && (terpakai.get(c.id) ?? 0) > 0)
    .map((c) => ({ id: c.id, nama: c.nama, pakai: terpakai.get(c.id) ?? 0 }))
    .sort((a, b) => b.pakai - a.pakai)

  const totalBatas = dianggarkan.reduce((s, r) => s + r.batas, 0)
  const totalPakai = dianggarkan.reduce((s, r) => s + r.pakai, 0)
  const sisa = totalBatas - totalPakai
  const persenTotal = totalBatas > 0 ? (totalPakai / totalBatas) * 100 : 0
  const statusTotal = status(persenTotal)

  return (
    <main className="space-y-5">
      <header className="flex items-center justify-between px-4 pt-6">
        <h1 className="text-xl font-bold">Anggaran</h1>
        <Link
          href={`/anggaran/atur?bulan=${bulan}`}
          className="rounded-full bg-pine px-4 py-2 text-sm font-semibold text-white"
        >
          Atur anggaran
        </Link>
      </header>

      <div className="space-y-5 px-4">
        <MonthNav bulan={bulan} basePath="/anggaran" />

        {dianggarkan.length === 0 ? (
          <div className="rounded-2xl bg-card p-5 text-center ring-1 ring-border">
            <p className="font-medium">Belum ada anggaran untuk bulan ini</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Tentukan batas pengeluaran per kategori supaya mudah dipantau.
            </p>
            <Link
              href={`/anggaran/atur?bulan=${bulan}`}
              className="mt-4 inline-block rounded-full bg-pine px-5 py-2.5 text-sm font-semibold text-white"
            >
              Atur anggaran
            </Link>
          </div>
        ) : (
          <>
            {/* Ringkasan total */}
            <section className="space-y-3 rounded-2xl bg-card p-4 ring-1 ring-border">
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                  {sisa >= 0 ? 'Sisa anggaran' : 'Melebihi anggaran'}
                </p>
                <p
                  className={`text-2xl font-bold tabular-nums ${
                    sisa < 0 ? 'text-expense' : ''
                  }`}
                >
                  {rupiah(Math.abs(sisa))}
                </p>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full ${statusTotal.bar}`}
                  style={{ width: `${Math.min(100, persenTotal)}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Terpakai {rupiah(totalPakai)} dari {rupiah(totalBatas)} ({Math.round(persenTotal)}%)
              </p>
            </section>

            {/* Per kategori */}
            <section className="space-y-2">
              <h2 className="px-1 text-sm font-semibold text-muted-foreground">Per kategori</h2>
              <ul className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-border">
                {dianggarkan.map((r) => {
                  const s = status(r.persen)
                  return (
                    <li key={r.id} className="space-y-2 px-4 py-3">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="font-semibold">{r.nama}</p>
                        <p className="text-sm tabular-nums">
                          <span className="font-semibold">{rupiah(r.pakai)}</span>{' '}
                          <span className="text-muted-foreground">dari {rupiah(r.batas)}</span>
                        </p>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className={`h-full rounded-full ${s.bar}`}
                          style={{ width: `${Math.min(100, r.persen)}%` }}
                        />
                      </div>
                      <p className={`text-xs ${s.teks}`}>{pesan(r.pakai, r.batas, r.persen)}</p>
                    </li>
                  )
                })}
              </ul>
            </section>
          </>
        )}

        {/* Pengeluaran di luar anggaran */}
        {(tanpaAnggaran.length > 0 || tanpaKategori > 0) && (
          <section className="space-y-2">
            <h2 className="px-1 text-sm font-semibold text-muted-foreground">
              Pengeluaran tanpa anggaran
            </h2>
            <ul className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-border">
              {tanpaAnggaran.map((r) => (
                <li key={r.id} className="flex justify-between px-4 py-3 text-sm">
                  <span>{r.nama}</span>
                  <span className="font-semibold tabular-nums">{rupiah(r.pakai)}</span>
                </li>
              ))}
              {tanpaKategori > 0 && (
                <li className="flex justify-between px-4 py-3 text-sm">
                  <span>Tanpa kategori</span>
                  <span className="font-semibold tabular-nums">{rupiah(tanpaKategori)}</span>
                </li>
              )}
            </ul>
          </section>
        )}
      </div>
    </main>
  )
}
