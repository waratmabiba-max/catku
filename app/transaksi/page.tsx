import Link from 'next/link'
import { ChevronDown, Search } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { MonthNav } from '@/components/month-nav'
import { PageHeader } from '@/components/page-header'
import { TransactionRow } from '@/components/transaction-row'
import { geser, validBulan } from '@/lib/bulan'
import { labelHari, rupiah } from '@/lib/format'
import { fieldClass } from '@/lib/ui'

type SearchParams = {
  bulan?: string
  q?: string
  tipe?: string
  akun?: string
  kategori?: string
  oleh?: string
  semua?: string
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const BATAS_SEMUA = 300

export default async function TransaksiPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const sp = await searchParams

  const bulan = validBulan(sp.bulan)
  const awal = `${bulan}-01`
  const akhir = `${geser(bulan, 1)}-01`

  // Baca dan bersihkan parameter filter
  const q = (sp.q ?? '').trim().slice(0, 100)
  const tipe =
    sp.tipe === 'income' || sp.tipe === 'expense' || sp.tipe === 'transfer'
      ? sp.tipe
      : undefined
  const akun = sp.akun && UUID.test(sp.akun) ? sp.akun : undefined
  const kategori =
    sp.kategori === 'none'
      ? 'none'
      : sp.kategori && UUID.test(sp.kategori)
        ? sp.kategori
        : undefined
  const oleh = sp.oleh && UUID.test(sp.oleh) ? sp.oleh : undefined
  const semua = sp.semua === '1'

  const jumlahFilter = [tipe, akun, kategori, oleh, semua].filter(Boolean).length
  const filterAktif = jumlahFilter > 0 || q !== ''

  const supabase = await createClient()

  // Data pendukung dulu (kategori dibutuhkan untuk pencarian)
  const [{ data: accounts }, { data: categories }, { data: profiles }] = await Promise.all([
    supabase.from('accounts').select('id, nama').order('nama'),
    supabase.from('categories').select('id, nama, tipe').order('nama'),
    supabase.from('profiles').select('id, nama').order('nama'),
  ])

  // Susun query transaksi
  let query = supabase.from('transactions').select('*')
  if (!semua) query = query.gte('tanggal', awal).lt('tanggal', akhir)
  if (tipe) query = query.eq('tipe', tipe)
  if (kategori === 'none') query = query.is('category_id', null)
  else if (kategori) query = query.eq('category_id', kategori)
  if (oleh) query = query.eq('dicatat_oleh', oleh)

  /// Setiap kelompok "atau" dipasang lewat .or(); beberapa .or() otomatis digabung "dan"
  const grup: string[] = []

  // Kata kunci: cocok dengan catatan ATAU nama kategori
  const kata = q.replace(/[,()"\\%*_]/g, ' ').replace(/\s+/g, ' ').trim()
  if (kata) {
    const idKategori = (categories ?? [])
      .filter((c) => c.nama.toLowerCase().includes(kata.toLowerCase()))
      .map((c) => c.id)

    const syarat = [`catatan.ilike."*${kata}*"`]
    if (idKategori.length > 0) syarat.push(`category_id.in.(${idKategori.join(',')})`)
    grup.push(syarat.join(','))
  }

  // Rekening: transaksi dari rekening itu ATAU transfer masuk ke rekening itu
  if (akun) grup.push(`account_id.eq.${akun},transfer_ke_id.eq.${akun}`)

  for (const g of grup) query = query.or(g)

  let urut = query
    .order('tanggal', { ascending: false })
    .order('created_at', { ascending: false })
  if (semua) urut = urut.limit(BATAS_SEMUA)

  const { data: transaksi } = await urut

  const namaRekening = new Map(accounts?.map((a) => [a.id, a.nama]))
  const namaKategori = new Map(categories?.map((c) => [c.id, c.nama]))
  const namaOrang = new Map(profiles?.map((p) => [p.id, p.nama]))

  const rows = transaksi ?? []

  // Kelompokkan per hari
  const perHari = new Map<string, typeof rows>()
  for (const t of rows) {
    const daftar = perHari.get(t.tanggal)
    if (daftar) daftar.push(t)
    else perHari.set(t.tanggal, [t])
  }

  // Ringkasan hasil saringan (transfer tidak dihitung)
  let pemasukan = 0
  let pengeluaran = 0
  for (const t of rows) {
    if (t.tipe === 'income') pemasukan += Number(t.jumlah)
    else if (t.tipe === 'expense') pengeluaran += Number(t.jumlah)
  }

  const paramFilter = { q, tipe, akun, kategori, oleh }
  const resetHref = `/transaksi?bulan=${bulan}`

  return (
    <main>
      <PageHeader title="Riwayat" />

      <div className="space-y-4 px-4">
        {/* Pencarian dan filter */}
        <form method="get" action="/transaksi" className="space-y-3">
          <input type="hidden" name="bulan" value={bulan} />

          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
              <input
                name="q"
                defaultValue={q}
                placeholder="Cari catatan atau kategori"
                autoComplete="off"
                className={`${fieldClass} pl-10`}
              />
            </div>
            <button
              type="submit"
              className="h-12 shrink-0 rounded-xl bg-pine px-5 font-semibold text-white"
            >
              Cari
            </button>
          </div>

          <details
            open={jumlahFilter > 0}
            className="group rounded-2xl bg-card ring-1 ring-border"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-2 font-medium">
                Filter
                {jumlahFilter > 0 && (
                  <span className="grid size-5 place-items-center rounded-full bg-pine text-xs font-bold text-white">
                    {jumlahFilter}
                  </span>
                )}
              </span>
              <ChevronDown className="size-5 text-muted-foreground transition-transform group-open:rotate-180" />
            </summary>

            <div className="space-y-3 border-t px-4 py-4">
              <div className="space-y-1.5">
                <label htmlFor="f-tipe" className="text-sm font-medium">Jenis</label>
                <select id="f-tipe" name="tipe" defaultValue={tipe ?? ''} className={fieldClass}>
                  <option value="">Semua jenis</option>
                  <option value="expense">Pengeluaran</option>
                  <option value="income">Pemasukan</option>
                  <option value="transfer">Transfer</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="f-akun" className="text-sm font-medium">Rekening</label>
                <select id="f-akun" name="akun" defaultValue={akun ?? ''} className={fieldClass}>
                  <option value="">Semua rekening</option>
                  {accounts?.map((a) => (
                    <option key={a.id} value={a.id}>{a.nama}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="f-kategori" className="text-sm font-medium">Kategori</label>
                <select
                  id="f-kategori"
                  name="kategori"
                  defaultValue={kategori ?? ''}
                  className={fieldClass}
                >
                  <option value="">Semua kategori</option>
                  <option value="none">Tanpa kategori</option>
                  <optgroup label="Pengeluaran">
                    {categories
                      ?.filter((c) => c.tipe === 'expense')
                      .map((c) => (
                        <option key={c.id} value={c.id}>{c.nama}</option>
                      ))}
                  </optgroup>
                  <optgroup label="Pemasukan">
                    {categories
                      ?.filter((c) => c.tipe === 'income')
                      .map((c) => (
                        <option key={c.id} value={c.id}>{c.nama}</option>
                      ))}
                  </optgroup>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="f-oleh" className="text-sm font-medium">Dicatat oleh</label>
                <select id="f-oleh" name="oleh" defaultValue={oleh ?? ''} className={fieldClass}>
                  <option value="">Semua</option>
                  {profiles?.map((p) => (
                    <option key={p.id} value={p.id}>{p.nama}</option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-3 py-1">
                <input
                  type="checkbox"
                  name="semua"
                  value="1"
                  defaultChecked={semua}
                  className="size-5 accent-[#0f4c3a]"
                />
                <span className="text-sm font-medium">Cari di semua bulan</span>
              </label>

              <button
                type="submit"
                className="h-12 w-full rounded-xl border border-input bg-card font-semibold"
              >
                Terapkan filter
              </button>
            </div>
          </details>
        </form>

        {/* Navigasi bulan (disembunyikan saat mencari di semua bulan) */}
        {!semua && <MonthNav bulan={bulan} basePath="/transaksi" params={paramFilter} />}

        {/* Ringkasan hasil saringan */}
        {filterAktif && (
          <div className="space-y-1.5 rounded-2xl bg-card p-4 ring-1 ring-border">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-semibold">
                {rows.length} transaksi{semua ? ' di semua bulan' : ''}
              </p>
              <Link href={resetHref} className="text-sm font-medium text-pine">
                Reset filter
              </Link>
            </div>
            <div className="flex gap-4 text-sm font-semibold tabular-nums">
              <span className="text-income">+{rupiah(pemasukan)}</span>
              <span className="text-expense">-{rupiah(pengeluaran)}</span>
            </div>
            {semua && rows.length >= BATAS_SEMUA && (
              <p className="text-xs text-muted-foreground">
                Menampilkan {BATAS_SEMUA} transaksi terbaru. Persempit pencarian untuk hasil lebih tepat.
              </p>
            )}
          </div>
        )}

        {/* Daftar */}
        {rows.length === 0 && (
          <div className="rounded-2xl bg-card p-5 text-center ring-1 ring-border">
            {filterAktif ? (
              <>
                <p className="font-medium">Tidak ada transaksi yang cocok</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Coba kata lain, longgarkan filter, atau cari di semua bulan.
                </p>
              </>
            ) : (
              <>
                <p className="font-medium">Belum ada transaksi di bulan ini</p>
                <Link
                  href="/transaksi/baru"
                  className="mt-3 inline-block rounded-full bg-pine px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Catat transaksi
                </Link>
              </>
            )}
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
