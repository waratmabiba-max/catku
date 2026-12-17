import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { geser, labelBulan } from '@/lib/bulan'

type Props = {
  bulan: string
  basePath: string
  params?: Record<string, string | undefined> // filter lain yang ikut dibawa
}

export function MonthNav({ bulan, basePath, params = {} }: Props) {
  const href = (b: string) => {
    const sp = new URLSearchParams()
    for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v)
    sp.set('bulan', b)
    return `${basePath}?${sp.toString()}`
  }

  const tombol = 'grid size-10 place-items-center rounded-full'

  return (
    <div className="flex items-center justify-between rounded-full bg-card p-1 ring-1 ring-border">
      <Link href={href(geser(bulan, -1))} aria-label="Bulan sebelumnya" className={tombol}>
        <ChevronLeft className="size-5" />
      </Link>
      <span className="font-semibold">{labelBulan(bulan)}</span>
      <Link href={href(geser(bulan, 1))} aria-label="Bulan berikutnya" className={tombol}>
        <ChevronRight className="size-5" />
      </Link>
    </div>
  )
}
