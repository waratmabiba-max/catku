import Link from 'next/link'
import { CalendarClock, TriangleAlert } from 'lucide-react'
import type { Database } from '@/types/database'
import { rupiah, tanggalPendek } from '@/lib/format'

type Berulang = Database['public']['Tables']['recurring_transactions']['Row']

const MS_HARI = 86_400_000

const selisihHari = (dari: string, ke: string) =>
  Math.round((Date.parse(`${ke}T00:00:00Z`) - Date.parse(`${dari}T00:00:00Z`)) / MS_HARI)

function labelSisa(n: number) {
  if (n <= 0) return 'Hari ini'
  if (n === 1) return 'Besok'
  return `${n} hari lagi`
}

// Simulasi saldo per rekening, urut tanggal jatuh tempo
function simulasi(
  items: Berulang[],
  saldo: Map<string, number>,
  abaikan: Set<string>,
  rekening: Map<string, string>
) {
  const berjalan = new Map<string, number>()
  const terendah = new Map<string, number>()
  const kurangIds = new Set<string>()

  for (const b of items) {
    if (abaikan.has(b.account_id)) continue

    const awal = berjalan.get(b.account_id) ?? saldo.get(b.account_id) ?? 0
    const nilai = Number(b.jumlah)
    const akhir = b.tipe === 'income' ? awal + nilai : awal - nilai

    berjalan.set(b.account_id, akhir)
    terendah.set(b.account_id, Math.min(terendah.get(b.account_id) ?? awal, akhir))

    if (b.tipe === 'expense' && akhir < 0) kurangIds.add(b.id)
  }

  const kekurangan = [...terendah.entries()]
    .filter(([, nilai]) => nilai < 0)
    .map(([id, nilai]) => ({
      id,
      nama: rekening.get(id) ?? 'Rekening',
      jumlah: -nilai,
    }))
    .sort((a, b) => b.jumlah - a.jumlah)

  return { kurangIds, kekurangan }
}

type Props = {
  items: Berulang[]
  hariIni: string
  rekening: Map<string, string>
  saldo: Map<string, number>
  abaikan: Set<string>
}

export function UpcomingBills({ items, hariIni, rekening, saldo, abaikan }: Props) {
  if (items.length === 0) return null

  const { kurangIds, kekurangan } = simulasi(items, saldo, abaikan, rekening)

  const totalKeluar = items
    .filter((b) => b.tipe === 'expense')
    .reduce((s, b) => s + Number(b.jumlah), 0)

  return (
    <div className="space-y-3 rounded-2xl bg-card p-4 ring-1 ring-border">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold">Akan datang</h2>
          <p className="text-xs text-muted-foreground">Jatuh tempo 7 hari ke depan</p>
        </div>
        <Link href="/akun/berulang" className="text-sm font-medium text-pine">
          Kelola
        </Link>
      </div>

      {kekurangan.length > 0 && (
        <div role="alert" className="space-y-1.5 rounded-xl bg-expense/10 p-3 text-sm text-expense">
          <p className="flex items-center gap-2 font-semibold">
            <TriangleAlert className="size-4 shrink-0" />
            Saldo mungkin tidak cukup
          </p>
          <ul className="space-y-0.5">
            {kekurangan.map((k) => (
              <li key={k.id}>
                {k.nama} kurang sekitar{' '}
                <span className="font-bold tabular-nums">{rupiah(k.jumlah)}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-foreground/70">
            Perkiraan hanya menghitung transaksi berulang. Isi saldo atau pindahkan dana lewat
            transfer sebelum jatuh tempo.
          </p>
        </div>
      )}

      <ul className="divide-y">
        {items.map((b) => {
          const sisa = selisihHari(hariIni, b.berikutnya)
          const mendesak = sisa <= 1
          const masuk = b.tipe === 'income'
          const kurang = kurangIds.has(b.id)

          return (
            <li key={b.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-full ${
                  kurang
                    ? 'bg-expense/10 text-expense'
                    : mendesak
                      ? 'bg-marigold/25 text-foreground'
                      : 'bg-pine/10 text-pine'
                }`}
              >
                <CalendarClock className="size-5" />
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{b.nama}</p>
                <div className="flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                  <span className={mendesak ? 'font-semibold text-foreground' : ''}>
                    {labelSisa(sisa)}
                  </span>
                  <span>{tanggalPendek(b.berikutnya)}</span>
                  <span>{rekening.get(b.account_id)}</span>
                  {kurang && <span className="font-semibold text-expense">Saldo tidak cukup</span>}
                </div>
              </div>

              <p
                className={`shrink-0 font-bold tabular-nums ${
                  masuk ? 'text-income' : 'text-expense'
                }`}
              >
                {masuk ? '+' : '-'}
                {rupiah(Number(b.jumlah))}
              </p>
            </li>
          )
        })}
      </ul>

      {totalKeluar > 0 && (
        <p className="flex items-baseline justify-between gap-3 border-t pt-3 text-sm">
          <span className="text-muted-foreground">Total pengeluaran terjadwal</span>
          <span className="font-semibold tabular-nums">{rupiah(totalKeluar)}</span>
        </p>
      )}
    </div>
  )
}
