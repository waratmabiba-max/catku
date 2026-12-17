import type { createClient } from '@/lib/supabase/server'
import { geser, validBulan } from '@/lib/bulan'

type Supa = Awaited<ReturnType<typeof createClient>>

export type FilterParams = {
  bulan?: string
  q?: string
  tipe?: string
  akun?: string
  kategori?: string
  oleh?: string
  semua?: string
}

type Tipe = 'income' | 'expense' | 'transfer'
const TIPE_VALID: Tipe[] = ['income', 'expense', 'transfer']

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

// Baca dan bersihkan parameter dari alamat halaman
export function bacaFilter(sp: FilterParams) {
  const bulan = validBulan(sp.bulan)

  const q = (sp.q ?? '').trim().slice(0, 100)
  const tipe: Tipe | undefined = TIPE_VALID.find((t) => t === sp.tipe)
  const akun = sp.akun && UUID.test(sp.akun) ? sp.akun : undefined
  const kategori =
    sp.kategori === 'none'
      ? 'none'
      : sp.kategori && UUID.test(sp.kategori)
        ? sp.kategori
        : undefined
  const oleh = sp.oleh && UUID.test(sp.oleh) ? sp.oleh : undefined
  const semua = sp.semua === '1'

  return {
    bulan,
    awal: `${bulan}-01`,
    akhir: `${geser(bulan, 1)}-01`,
    q,
    tipe,
    akun,
    kategori,
    oleh,
    semua,
  }
}

export type Filter = ReturnType<typeof bacaFilter>

// Jumlah filter yang aktif (di luar kata pencarian)
export function jumlahFilterAktif(f: Filter) {
  return [f.tipe, f.akun, f.kategori, f.oleh, f.semua].filter(Boolean).length
}

// Susun query transaksi sesuai filter (urutan dan batas diatur oleh pemanggil)
export function buatQuery(
  supabase: Supa,
  f: Filter,
  categories: { id: string; nama: string }[]
) {
  let query = supabase.from('transactions').select('*')

  if (!f.semua) query = query.gte('tanggal', f.awal).lt('tanggal', f.akhir)
  if (f.tipe) query = query.eq('tipe', f.tipe)
  if (f.kategori === 'none') query = query.is('category_id', null)
  else if (f.kategori) query = query.eq('category_id', f.kategori)
  if (f.oleh) query = query.eq('dicatat_oleh', f.oleh)

  // Setiap kelompok "atau" dipasang lewat .or(); beberapa .or() otomatis digabung "dan"
  const grup: string[] = []

  // Kata kunci: cocok dengan catatan ATAU nama kategori
  const kata = f.q.replace(/[,()"\\%*_]/g, ' ').replace(/\s+/g, ' ').trim()
  if (kata) {
    const idKategori = categories
      .filter((c) => c.nama.toLowerCase().includes(kata.toLowerCase()))
      .map((c) => c.id)

    const syarat = [`catatan.ilike."*${kata}*"`]
    if (idKategori.length > 0) syarat.push(`category_id.in.(${idKategori.join(',')})`)
    grup.push(syarat.join(','))
  }

  // Rekening: transaksi dari rekening itu ATAU transfer masuk ke rekening itu
  if (f.akun) grup.push(`account_id.eq.${f.akun},transfer_ke_id.eq.${f.akun}`)

  for (const g of grup) query = query.or(g)

  return query
}
