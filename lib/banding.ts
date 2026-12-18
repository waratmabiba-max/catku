import type { createClient } from '@/lib/supabase/server'

type Supa = Awaited<ReturnType<typeof createClient>>

const UKURAN_HALAMAN = 1000
const BATAS_HALAMAN = 50

// Total pengeluaran per kategori dalam satu periode.
// Kunci 'none' dipakai untuk transaksi tanpa kategori.
export async function pengeluaranPerKategori(supabase: Supa, dari: string, sampai: string) {
  const hasil = new Map<string, number>()

  for (let h = 0; h < BATAS_HALAMAN; h++) {
    const mulai = h * UKURAN_HALAMAN

    const { data, error } = await supabase
      .from('transactions')
      .select('category_id, jumlah')
      .eq('tipe', 'expense')
      .gte('tanggal', dari)
      .lt('tanggal', sampai)
      .order('id')
      .range(mulai, mulai + UKURAN_HALAMAN - 1)

    if (error || !data) break

    for (const t of data) {
      const key = t.category_id ?? 'none'
      hasil.set(key, (hasil.get(key) ?? 0) + Number(t.jumlah))
    }

    if (data.length < UKURAN_HALAMAN) break
  }

  return hasil
}
