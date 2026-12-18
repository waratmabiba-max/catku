import type { createClient } from '@/lib/supabase/server'

type Supa = Awaited<ReturnType<typeof createClient>>

export const hariIniWib = () =>
  new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' })

export function tambahHari(iso: string, n: number) {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

// Mencatat transaksi berulang yang sudah jatuh tempo.
// Kalau gagal, halaman tetap jalan seperti biasa.
export async function prosesBerulang(supabase: Supa) {
  await supabase.rpc('proses_transaksi_berulang')
}

// Aturan aktif yang jatuh tempo dalam sekian hari ke depan
export async function ambilMendatang(supabase: Supa, hari = 7) {
  const batas = tambahHari(hariIniWib(), hari)

  const { data } = await supabase
    .from('recurring_transactions')
    .select('*')
    .eq('aktif', true)
    .lte('berikutnya', batas)
    .order('berikutnya')

  return data ?? []
}
