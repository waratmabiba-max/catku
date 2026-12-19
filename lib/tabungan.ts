import type { createClient } from '@/lib/supabase/server'

type Supa = Awaited<ReturnType<typeof createClient>>

const UKURAN_HALAMAN = 1000
const BATAS_HALAMAN = 50
const MS_HARI = 86_400_000

// Dana terkumpul per tujuan (setoran dikurangi penarikan).
// Kalau goalId diisi, hanya tujuan itu yang dihitung.
export async function ambilTerkumpul(supabase: Supa, goalId?: string) {
  const hasil = new Map<string, number>()

  for (let h = 0; h < BATAS_HALAMAN; h++) {
    const mulai = h * UKURAN_HALAMAN

    let query = supabase.from('savings_entries').select('goal_id, tipe, jumlah')
    if (goalId) query = query.eq('goal_id', goalId)

    const { data, error } = await query
      .order('id')
      .range(mulai, mulai + UKURAN_HALAMAN - 1)

    if (error || !data) break

    for (const e of data) {
      const n = Number(e.jumlah)
      hasil.set(e.goal_id, (hasil.get(e.goal_id) ?? 0) + (e.tipe === 'deposit' ? n : -n))
    }

    if (data.length < UKURAN_HALAMAN) break
  }

  return hasil
}

export type Progres = {
  persen: number
  sisa: number
  tercapai: boolean
  terlambat: boolean
  perBulan: number | null
}

export function hitungProgres(
  target: number,
  terkumpul: number,
  tenggat: string | null,
  hariIni: string
): Progres {
  const tercapai = terkumpul >= target
  const sisa = Math.max(0, target - terkumpul)
  const persen = target > 0 ? Math.max(0, Math.min(100, (terkumpul / target) * 100)) : 0

  let terlambat = false
  let perBulan: number | null = null

  if (tenggat && !tercapai) {
    if (tenggat < hariIni) {
      terlambat = true
    } else {
      const hari = Math.round(
        (Date.parse(`${tenggat}T00:00:00Z`) - Date.parse(`${hariIni}T00:00:00Z`)) / MS_HARI
      )
      const bulan = Math.max(1, Math.ceil(hari / 30))
      perBulan = sisa / bulan
    }
  }

  return { persen, sisa, tercapai, terlambat, perBulan }
}

// Urutan: yang belum tercapai dulu (tenggat terdekat di atas), lalu yang sudah tercapai
export function urutkanTujuan<
  T extends { id: string; target: number | string; tenggat: string | null; created_at: string },
>(goals: T[], terkumpul: Map<string, number>) {
  const selesai = (g: T) => (terkumpul.get(g.id) ?? 0) >= Number(g.target)

  return [...goals].sort((a, b) => {
    const sa = selesai(a)
    const sb = selesai(b)
    if (sa !== sb) return sa ? 1 : -1
    if (a.tenggat && b.tenggat && a.tenggat !== b.tenggat) {
      return a.tenggat < b.tenggat ? -1 : 1
    }
    if (a.tenggat && !b.tenggat) return -1
    if (!a.tenggat && b.tenggat) return 1
    return a.created_at < b.created_at ? -1 : 1
  })
}
