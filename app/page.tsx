import Link from 'next/link'
import { LogOut, ArrowDownLeft, ArrowUpRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { logout } from './login/actions'
import { DeltaChip } from '@/components/delta-chip'
import { DeltaKecil } from '@/components/delta-kecil'
import { MonthNav } from '@/components/month-nav'
import { SavingsSummary } from '@/components/savings-summary'
import { TransactionRow } from '@/components/transaction-row'
import { TrendChart, type TitikTren } from '@/components/trend-chart'
import { UpcomingBills } from '@/components/upcoming-bills'
import { pengeluaranPerKategori } from '@/lib/banding'
import { bulanSekarang, geser, labelBulan, validBulan } from '@/lib/bulan'
import { rupiah, sapaan } from '@/lib/format'
import { ambilMendatang, hariIniWib, prosesBerulang, tambahHari } from '@/lib/berulang'
import { ambilTerkumpul } from '@/lib/tabungan'

const WARNA = ['#4a6fa5', '#2a9d8f', '#8a4f7d', '#7a8b3a', '#5a54a3']
const WARNA_LAINNYA = '#9aa8a1'

function warnaBar(persen: number) {
  if (persen >= 100) return 'bg-expense'
  if (persen >= 80) return 'bg-marigold'
  return 'bg-pine'
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ bulan?: string }>
}) {
  const { bulan: bulanParam } = await searchParams
  const bulan = validBulan(bulanParam)
  const awal = `${bulan}-01`
  const akhir = `${geser(bulan, 1)}-01`
  const awalTren = `${geser(bulan, -5)}-01`

  // Periode pembanding: bulan berjalan dibanding tanggal yang sama bulan lalu,
  // bulan lain dibanding seluruh bulan sebelumnya
  const hariIni = hariIniWib()
  const sedangBerjalan = bulan === bulanSekarang()
  const masaDepan = bulan > bulanSekarang()
  const bulanLalu = geser(bulan, -1)
  const awalLalu = `${bulanLalu}-01`
  const tanggalHariIni = Number(hariIni.slice(8, 10))
  const batasHari = tambahHari(awalLalu, tanggalHariIni)
  const akhirBanding = sedangBerjalan && batasHari < awal ? batasHari : awal
  const konteksBanding = sedangBerjalan
    ? `tanggal 1-${tanggalHariIni} bulan lalu`
    : labelBulan(bulanLalu)

  const supabase = await createClient()
  const { data: auth } = await supabase.auth.getClaims()
  const userId = auth?.claims.sub ?? ''

  // Catat transaksi berulang yang sudah jatuh tempo (sebelum data dibaca)
  await prosesBerulang(supabase)

  const [
    { data: saldo },
    { data: transaksi },
    { data: categories },
    { data: accounts },
    { data: profiles },
    { data: budgets },
    { data: tren },
    { data: banding },
    { data: tujuan },
    mendatang,
    perKategoriLalu,
    terkumpulTujuan,
  ] = await Promise.all([
    supabase.from('account_balances').select('*'),
    supabase
      .from('transactions')
      .select('*')
      .gte('tanggal', awal)
      .lt('tanggal', akhir)
      .order('tanggal', { ascending: false })
      .order('created_at', { ascending: false }),
    supabase.from('categories').select('id, nama'),
    supabase.from('accounts').select('id, nama, tipe'),
    supabase.from('profiles').select('id, nama'),
    supabase.from('budgets').select('category_id, batas').eq('bulan', awal),
    supabase.rpc('ringkasan_bulanan', { dari: awalTren, sampai: akhir }),
    supabase.rpc('ringkasan_bulanan', { dari: awalLalu, sampai: akhirBanding }),
    supabase.from('savings_goals').select('*'),
    ambilMendatang(supabase, 7),
    pengeluaranPerKategori(supabase, awalLalu, akhirBanding),
    ambilTerkumpul(supabase),
  ])

  const rows = transaksi ?? []
  const namaKategori = new Map(categories?.map((c) => [c.id, c.nama]))
  const namaRekening = new Map(accounts?.map((a) => [a.id, a.nama]))
  const namaOrang = new Map(profiles?.map((p) => [p.id, p.nama]))
  const namaSaya = namaOrang.get(userId)

  // Untuk peringatan saldo kurang: saldo saat ini per rekening,
  // dan rekening kartu kredit (tidak diperiksa)
  const saldoMap = new Map<string, number>()
  for (const s of saldo ?? []) {
    if (s.id) saldoMap.set(s.id, Number(s.saldo ?? 0))
  }
  const kartuKredit = new Set(
    (accounts ?? []).filter((a) => a.tipe === 'kartu_kredit').map((a) => a.id)
  )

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

  // Angka pembanding (periode yang sama bulan lalu)
  const barisLalu = (banding ?? []).find((r) => r.bulan === bulanLalu)
  const pemasukanLalu = Number(barisLalu?.pemasukan ?? 0)
  const pengeluaranLalu = Number(barisLalu?.pengeluaran ?? 0)

  // Perbandingan per kategori hanya ditampilkan kalau ada data pembanding
  const totalLaluKategori = [...perKategoriLalu.values()].reduce((s, v) => s + v, 0)
  const tampilBanding = !masaDepan && totalLaluKategori > 0

  const rincian = [...perKategori.entries()]
    .map(([id, total]) => ({
      id,
      nama: id === 'none' ? 'Tanpa kategori' : (namaKategori.get(id) ?? '-'),
      total,
      lalu: perKategoriLalu.get(id) ?? 0,
    }))
    .sort((a, b) => b.total - a.total)

  const top = rincian.slice(0, 5)
  const sisa = rincian.slice(5)
  const sisaLain = sisa.reduce((s, r) => s + r.total, 0)
  const sisaLainLalu = sisa.reduce((s, r) => s + r.lalu, 0)
  const segmen =
    sisaLain > 0
      ? [...top, { id: 'lainnya', nama: 'Lainnya', total: sisaLain, lalu: sisaLainLalu }]
      : top
  const warnaSegmen = (nama: string, i: number) =>
    nama === 'Lainnya' ? WARNA_LAINNYA : WARNA[i]

  // Kategori dengan kenaikan rupiah terbesar dibanding periode lalu
  const kenaikan = rincian
    .map((r) => ({ nama: r.nama, selisih: r.total - r.lalu }))
    .filter((r) => r.selisih > 0)
    .sort((a, b) => b.selisih - a.selisih)[0]

  // Ringkasan anggaran bulan terpilih
  const batasMap = new Map(budgets?.map((b) => [b.category_id, Number(b.batas)] as const))
  let totalBatas = 0
  let totalPakai = 0
  const perhatian: { nama: string; pakai: number; batas: number; persen: number }[] = []

  for (const [id, batas] of batasMap) {
    const pakai = perKategori.get(id) ?? 0
    totalBatas += batas
    totalPakai += pakai
    const persen = batas > 0 ? (pakai / batas) * 100 : 0
    if (persen >= 80) {
      perhatian.push({ nama: namaKategori.get(id) ?? '-', pakai, batas, persen })
    }
  }
  perhatian.sort((a, b) => b.persen - a.persen)

  const sisaAnggaran = totalBatas - totalPakai
  const persenAnggaran = totalBatas > 0 ? (totalPakai / totalBatas) * 100 : 0

  // Data tren 6 bulan (bulan kosong diisi nol)
  const trenMap = new Map((tren ?? []).map((r) => [r.bulan, r] as const))
  const dataTren: TitikTren[] = Array.from({ length: 6 }, (_, i) => {
    const b = geser(bulan, i - 5)
    const r = trenMap.get(b)
    return {
      bulan: b,
      pemasukan: Number(r?.pemasukan ?? 0),
      pengeluaran: Number(r?.pengeluaran ?? 0),
    }
  })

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

      {/* Akan datang (selalu dihitung dari hari ini) */}
      {mendatang.length > 0 && (
        <section className="px-4">
          <UpcomingBills
            items={mendatang}
            hariIni={hariIni}
            rekening={namaRekening}
            saldo={saldoMap}
            abaikan={kartuKredit}
          />
        </section>
      )}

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
            {!masaDepan && (
              <DeltaChip
                sekarang={pemasukan}
                lalu={pemasukanLalu}
                jenis="income"
                konteks={konteksBanding}
              />
            )}
          </div>
          <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="grid size-7 place-items-center rounded-full bg-expense/10 text-expense">
                <ArrowUpRight className="size-4" />
              </span>
              Pengeluaran
            </div>
            <p className="mt-2 text-lg font-bold tabular-nums">{rupiah(pengeluaran)}</p>
            {!masaDepan && (
              <DeltaChip
                sekarang={pengeluaran}
                lalu={pengeluaranLalu}
                jenis="expense"
                konteks={konteksBanding}
              />
            )}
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

      {/* Ringkasan anggaran */}
      <section className="px-4">
        {batasMap.size === 0 ? (
          <Link
            href={`/anggaran/atur?bulan=${bulan}`}
            className="block rounded-2xl bg-card p-4 ring-1 ring-border"
          >
            <p className="font-semibold">Belum ada anggaran bulan ini</p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Atur batas pengeluaran per kategori supaya mudah dipantau.
            </p>
            <span className="mt-3 inline-block rounded-full bg-pine px-4 py-2 text-sm font-semibold text-white">
              Atur anggaran
            </span>
          </Link>
        ) : (
          <div className="space-y-3 rounded-2xl bg-card p-4 ring-1 ring-border">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Anggaran</h2>
              <Link href={`/anggaran?bulan=${bulan}`} className="text-sm font-medium text-pine">
                Lihat
              </Link>
            </div>

            <div className="flex items-baseline justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                {sisaAnggaran >= 0 ? 'Sisa anggaran' : 'Melebihi anggaran'}
              </p>
              <p
                className={`text-2xl font-bold tabular-nums ${
                  sisaAnggaran < 0 ? 'text-expense' : ''
                }`}
              >
                {rupiah(Math.abs(sisaAnggaran))}
              </p>
            </div>

            <div className="h-2.5 overflow-hidden rounded-full bg-muted">
              <div
                className={`h-full rounded-full ${warnaBar(persenAnggaran)}`}
                style={{ width: `${Math.min(100, persenAnggaran)}%` }}
              />
            </div>

            <p className="text-xs text-muted-foreground">
              Terpakai {rupiah(totalPakai)} dari {rupiah(totalBatas)} ({Math.round(persenAnggaran)}%)
            </p>

            {perhatian.length > 0 && (
              <div className="space-y-2 border-t pt-3">
                <p className="text-sm font-semibold">Perlu perhatian</p>
                <ul className="space-y-2">
                  {perhatian.slice(0, 3).map((p) => (
                    <li key={p.nama} className="flex items-center justify-between gap-3 text-sm">
                      <span className="min-w-0 flex-1 truncate">{p.nama}</span>
                      <span className="text-xs text-muted-foreground tabular-nums">
                        {rupiah(p.pakai)} dari {rupiah(p.batas)}
                      </span>
                      <span
                        className={`w-12 rounded-full py-0.5 text-center text-xs font-bold ${
                          p.persen >= 100
                            ? 'bg-expense/10 text-expense'
                            : 'bg-marigold/25 text-foreground'
                        }`}
                      >
                        {Math.round(p.persen)}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Tujuan tabungan */}
      <section className="px-4">
        <SavingsSummary goals={tujuan ?? []} terkumpul={terkumpulTujuan} hariIni={hariIni} />
      </section>

      {/* Komposisi pengeluaran */}
      <section className="space-y-3 px-4">
        <div className="space-y-1">
          <h2 className="font-semibold">Komposisi pengeluaran</h2>
          <p className="text-xs text-muted-foreground">
            Persentase dari total pengeluaran bulan ini
          </p>
          {tampilBanding && (
            <p className="text-xs">
              {kenaikan ? (
                <>
                  <span className="text-muted-foreground">Kenaikan terbesar: </span>
                  <span className="font-semibold text-expense">
                    {kenaikan.nama} (+{rupiah(kenaikan.selisih)})
                  </span>
                </>
              ) : (
                <span className="font-semibold text-income">Tidak ada kategori yang naik</span>
              )}
              <span className="text-muted-foreground"> dibanding {konteksBanding}</span>
            </p>
          )}
        </div>

        {segmen.length === 0 ? (
          <p className="rounded-2xl bg-card p-4 text-sm text-muted-foreground ring-1 ring-border">
            Belum ada pengeluaran bulan ini.
          </p>
        ) : (
          <div className="space-y-4 rounded-2xl bg-card p-4 ring-1 ring-border">
            <div className="flex h-3 gap-0.5 overflow-hidden rounded-full">
              {segmen.map((s, i) => (
                <div
                  key={s.id}
                  style={{
                    width: `${(s.total / pengeluaran) * 100}%`,
                    backgroundColor: warnaSegmen(s.nama, i),
                  }}
                />
              ))}
            </div>
            <ul className="space-y-3">
              {segmen.map((s, i) => (
                <li key={s.id} className="flex items-center gap-3 text-sm">
                  <span
                    className="size-3 shrink-0 rounded-full"
                    style={{ backgroundColor: warnaSegmen(s.nama, i) }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate">{s.nama}</p>
                    {tampilBanding && <DeltaKecil sekarang={s.total} lalu={s.lalu} />}
                  </div>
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

      {/* Tren 6 bulan */}
      <section className="space-y-3 px-4">
        <div>
          <h2 className="font-semibold">Tren 6 bulan</h2>
          <p className="text-xs text-muted-foreground">
            Ketuk satu bulan untuk melihat rinciannya
          </p>
        </div>
        <TrendChart data={dataTren} aktif={bulan} />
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
