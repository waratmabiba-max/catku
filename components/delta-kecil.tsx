import { TrendingDown, TrendingUp } from 'lucide-react'
import { rupiah } from '@/lib/format'

// Keterangan kecil perubahan pengeluaran sebuah kategori
export function DeltaKecil({ sekarang, lalu }: { sekarang: number; lalu: number }) {
  if (lalu === 0) {
    return <p className="text-xs text-muted-foreground">Baru bulan ini</p>
  }

  const selisih = sekarang - lalu
  const persen = Math.round((Math.abs(selisih) / lalu) * 100)

  if (persen === 0) {
    return <p className="text-xs text-muted-foreground">Sama seperti bulan lalu</p>
  }

  const naik = selisih > 0
  const Icon = naik ? TrendingUp : TrendingDown

  return (
    <p
      className={`flex items-center gap-1 text-xs font-medium ${
        naik ? 'text-expense' : 'text-income'
      }`}
    >
      <Icon className="size-3.5 shrink-0" />
      <span>
        {naik ? 'Naik' : 'Turun'} {persen}% ({rupiah(Math.abs(selisih))})
      </span>
    </p>
  )
}
