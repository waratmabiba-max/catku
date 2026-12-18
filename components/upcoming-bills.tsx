import Link from 'next/link'
import { CalendarClock } from 'lucide-react'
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

type Props = {
  items: Berulang[]
  hariIni: string
  rekening: Map<string, string>
}

export function UpcomingBills({ items, hariIni, rekening }: Props) {
  if (items.length === 0) return null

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

      <ul className="divide-y">
        {items.map((b) => {
          const sisa = selisihHari(hariIni, b.berikutnya)
          const mendesak = sisa <= 1
          const masuk = b.tipe === 'income'

          return (
            <li key={b.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-full ${
                  mendesak ? 'bg-marigold/25 text-foreground' : 'bg-pine/10 text-pine'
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
