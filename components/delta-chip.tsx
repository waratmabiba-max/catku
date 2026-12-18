import { TrendingDown, TrendingUp } from 'lucide-react'
import { rupiah } from '@/lib/format'

type Props = {
  sekarang: number
  lalu: number
  jenis: 'income' | 'expense'
  konteks: string // misalnya "November 2026" atau "tanggal 1-18 bulan lalu"
}

export function DeltaChip({ sekarang, lalu, jenis, konteks }: Props) {
  if (sekarang === 0 && lalu === 0) return null

  if (lalu === 0) {
    return <p className="mt-1.5 text-xs text-muted-foreground">Tidak ada data pembanding</p>
  }

  const selisih = sekarang - lalu
  const persen = Math.round((Math.abs(selisih) / lalu) * 100)

  if (persen === 0) {
    return <p className="mt-1.5 text-xs text-muted-foreground">Sama seperti {konteks}</p>
  }

  const naik = selisih > 0
  // Pemasukan naik = baik, pengeluaran turun = baik
  const baik = jenis === 'income' ? naik : !naik
  const Icon = naik ? TrendingUp : TrendingDown

  return (
    <div className="mt-1.5 space-y-0.5">
      <p
        className={`flex items-center gap-1 text-xs font-semibold ${
          baik ? 'text-income' : 'text-expense'
        }`}
      >
        <Icon className="size-3.5 shrink-0" />
        <span>
          {naik ? 'Naik' : 'Turun'} {persen}% ({rupiah(Math.abs(selisih))})
        </span>
      </p>
      <p className="text-xs text-muted-foreground">dibanding {konteks}</p>
    </div>
  )
}
