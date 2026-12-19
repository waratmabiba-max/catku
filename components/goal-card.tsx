import Link from 'next/link'
import { CircleCheck } from 'lucide-react'
import type { Database } from '@/types/database'
import { rupiah, tanggalPendek } from '@/lib/format'
import { hitungProgres } from '@/lib/tabungan'

type Goal = Database['public']['Tables']['savings_goals']['Row']

type Props = {
  goal: Goal
  terkumpul: number
  hariIni: string
}

export function GoalCard({ goal, terkumpul, hariIni }: Props) {
  const target = Number(goal.target)
  const p = hitungProgres(target, terkumpul, goal.tenggat, hariIni)
  const warna = p.tercapai ? 'bg-income' : p.terlambat ? 'bg-expense' : 'bg-pine'

  return (
    <Link
      href={`/tabungan/${goal.id}`}
      className="block space-y-3 rounded-2xl bg-card p-4 ring-1 ring-border"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="truncate font-semibold">{goal.nama}</p>
        {p.tercapai ? (
          <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-income">
            <CircleCheck className="size-4" />
            Tercapai
          </span>
        ) : (
          <span className="shrink-0 text-sm font-bold tabular-nums">
            {Math.floor(p.persen)}%
          </span>
        )}
      </div>

      <div className="h-2.5 overflow-hidden rounded-full bg-muted">
        <div className={`h-full rounded-full ${warna}`} style={{ width: `${p.persen}%` }} />
      </div>

      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-semibold tabular-nums">{rupiah(terkumpul)}</span>
        <span className="text-muted-foreground tabular-nums">dari {rupiah(target)}</span>
      </div>

      {!p.tercapai && (
        <div className="space-y-0.5 text-xs text-muted-foreground">
          <p>Sisa {rupiah(p.sisa)}</p>
          {goal.tenggat && (
            <p className={p.terlambat ? 'font-semibold text-expense' : ''}>
              {p.terlambat ? 'Lewat tenggat ' : 'Tenggat '}
              {tanggalPendek(goal.tenggat)}
            </p>
          )}
          {p.perBulan !== null && (
            <p>Perlu menabung sekitar {rupiah(Math.ceil(p.perBulan / 1000) * 1000)} per bulan</p>
          )}
        </div>
      )}
    </Link>
  )
}
