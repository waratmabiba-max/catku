import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { bacaFilter, buatQuery, jumlahFilterAktif } from '@/lib/transaksi-filter'
import type { Database } from '@/types/database'

type Trx = Database['public']['Tables']['transactions']['Row']

const UKURAN_HALAMAN = 1000

const JENIS = {
  income: 'Pemasukan',
  expense: 'Pengeluaran',
  transfer: 'Transfer',
} as const

// Bungkus teks untuk CSV; awalan = + - @ dinetralkan agar tidak dibaca sebagai rumus
function teks(nilai: string | null | undefined) {
  let s = nilai ?? ''
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return `"${s.replace(/"/g, '""')}"`
}

export async function GET(request: NextRequest) {
  const supabase = await createClient()

  const { data: auth } = await supabase.auth.getClaims()
  if (!auth?.claims) return new NextResponse('Belum login.', { status: 401 })

  const f = bacaFilter(Object.fromEntries(request.nextUrl.searchParams))

  const [{ data: accounts }, { data: categories }, { data: profiles }] = await Promise.all([
    supabase.from('accounts').select('id, nama'),
    supabase.from('categories').select('id, nama'),
    supabase.from('profiles').select('id, nama'),
  ])

  // Ambil semua baris per halaman (batas bawaan Supabase 1000 baris)
  const rows: Trx[] = []
  for (let dari = 0; ; dari += UKURAN_HALAMAN) {
    const { data, error } = await buatQuery(supabase, f, categories ?? [])
      .order('tanggal', { ascending: false })
      .order('created_at', { ascending: false })
      .order('id')
      .range(dari, dari + UKURAN_HALAMAN - 1)

    if (error) {
      return new NextResponse('Gagal mengambil data: ' + error.message, { status: 500 })
    }

    rows.push(...(data ?? []))
    if ((data?.length ?? 0) < UKURAN_HALAMAN) break
  }

  const namaRekening = new Map(accounts?.map((a) => [a.id, a.nama] as const))
  const namaKategori = new Map(categories?.map((c) => [c.id, c.nama] as const))
  const namaOrang = new Map(profiles?.map((p) => [p.id, p.nama] as const))

  const baris = [
    ['Tanggal', 'Jenis', 'Kategori', 'Rekening', 'Rekening tujuan', 'Jumlah', 'Catatan', 'Dicatat oleh']
      .map((h) => `"${h}"`)
      .join(';'),
    ...rows.map((t) =>
      [
        t.tanggal,
        teks(JENIS[t.tipe]),
        teks(t.category_id ? namaKategori.get(t.category_id) : ''),
        teks(namaRekening.get(t.account_id)),
        teks(t.transfer_ke_id ? namaRekening.get(t.transfer_ke_id) : ''),
        String(Math.round(Number(t.jumlah))),
        teks(t.catatan),
        teks(namaOrang.get(t.dicatat_oleh)),
      ].join(';')
    ),
  ]

  const difilter = jumlahFilterAktif(f) > 0 && !(jumlahFilterAktif(f) === 1 && f.semua)
  const cakupan = f.semua ? 'semua' : f.bulan
  const namaFile = `catatan-keuangan-${cakupan}${difilter || f.q ? '-filter' : ''}.csv`

  // BOM di awal agar Excel membaca huruf dengan benar; CRLF sebagai pemisah baris
  return new NextResponse('\uFEFF' + baris.join('\r\n') + '\r\n', {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${namaFile}"`,
      'Cache-Control': 'no-store',
    },
  })
}
