import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { geser, labelBulan } from '@/lib/bulan'

export function MonthNav({ bulan, basePath }: { bulan: string; basePath: string }) {
  const tombol = 'grid size-10 place-items-center rounded-full'
  return (
    <div className="flex items-center justify-between rounded-full bg-card p-1 ring-1 ring-border">
      <Link
        href={`${basePath}?bulan=${geser(bulan, -1)}`}
        aria-label="Bulan sebelumnya"
        className={tombol}
      >
        <ChevronLeft className="size-5" />
      </Link>
      <span className="font-semibold">{labelBulan(bulan)}</span>
      <Link
        href={`${basePath}?bulan=${geser(bulan, 1)}`}
        aria-label="Bulan berikutnya"
        className={tombol}
      >
        <ChevronRight className="size-5" />
      </Link>
    </div>
  )
}
