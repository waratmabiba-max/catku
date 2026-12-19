import Link from 'next/link'
import type { Database } from '@/types/database'
import { rupiah } from '@/lib/format'
import { hitungProgres, urutkanTujuan } from '@/lib/tabungan'

type Goal = Database['public']['Tables']['savings_goals']['Row']

type Props = {
  goals: Goal[]
  terkumpul: Map<string, number>
  hariIni: string
}

export function SavingsSummary({ goals, terkumpul, hariIni }: Props) {
  if (goals.length === 0) {
    return (
      <Link href="/tabungan" className="block rounded-2xl bg-card p-4 ring-1 ring-border">
        <p className="font-semibold">Belum ada tujuan tabungan</p>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Buat tujuan seperti dana darurat atau liburan, lalu pantau progresnya berdua.
        </p>
        <span className="mt-3 inline-block rounded-full bg-pine px-4 py-2 text-sm font-semibold text-white">
          Buat tujuan
        </span>
      </Link>
    )
  }

  const urut = urutkanTujuan(goals, terkumpul)
  const belum = urut.filter((g) => (terkumpul.get(g.id) ?? 0) < Number(g.target))
  const tampil = (belum.length > 0 ? belum : urut).slice(0, 3)
  const totalTerkumpul = goals.reduce((s, g) => s + (terkumpul.get(g.id) ?? 0), 0)

  return (
    <div className="space-y-4 rounded-2xl bg-card p-4 ring-1 ring-border">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold">Tabungan</h2>
          <p className="text-xs text-muted-foreground">
            {rupiah(totalTerkumpul)} terkumpul di {goals.length} tujuan
          </p>
        </div>
        <Link href="/tabungan" className="text-sm font-medium text-pine">
          Lihat semua
        </Link>
      </div>

      <ul className="space-y-4">
        {tampil.map((g) => {
          const t = terkumpul.get(g.id) ?? 0
          const p = hitungProgres(Number(g.target), t, g.tenggat, hariIni)
          const warna = p.tercapai ? 'bg-income' : p.terlambat ? 'bg-expense' : 'bg-pine'

          return (
            <li key={g.id}>
              <Link href={`/tabungan/${g.id}`} className="block space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="truncate font-medium">{g.nama}</span>
                  <span
                    className={`shrink-0 font-bold tabular-nums ${
                      p.tercapai ? 'text-income' : ''
                    }`}
                  >
                    {p.tercapai ? 'Tercapai' : `${Math.floor(p.persen)}%`}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full rounded-full ${warna}`}
                    style={{ width: `${p.persen}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground tabular-nums">
                  {rupiah(t)} dari {rupiah(Number(g.target))}
                </p>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
