import type { createClient } from '@/lib/supabase/server'

type Supa = Awaited<ReturnType<typeof createClient>>

// Mencatat transaksi berulang yang sudah jatuh tempo.
// Kalau gagal, halaman tetap jalan seperti biasa.
export async function prosesBerulang(supabase: Supa) {
  await supabase.rpc('proses_transaksi_berulang')
}
