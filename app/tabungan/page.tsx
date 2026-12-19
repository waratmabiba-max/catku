import { createClient } from '@/lib/supabase/server'
import { GoalCard } from '@/components/goal-card'
import { GoalForm } from '@/components/goal-form'
import { Notice } from '@/components/notice'
import { PageHeader } from '@/components/page-header'
import { hariIniWib } from '@/lib/berulang'
import { rupiah } from '@/lib/format'
import { ambilTerkumpul, urutkanTujuan } from '@/lib/tabungan'
import { tambahTujuan } from './actions'

export default async function TabunganPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>
}) {
  const { error, ok } = await searchParams

  const supabase = await createClient()
  const [{ data: goals }, terkumpul] = await Promise.all([
    supabase.from('savings_goals').select('*'),
    ambilTerkumpul(supabase),
  ])

  const daftar = goals ?? []
  const urut = urutkanTujuan(daftar, terkumpul)
  const hariIni = hariIniWib()
  const total = daftar.reduce((s, g) => s + (terkumpul.get(g.id) ?? 0), 0)

  return (
    <main>
      <PageHeader title="Tujuan tabungan" backHref="/" />

      <div className="space-y-5 px-4">
        <Notice error={error} ok={ok} />

        {daftar.length > 0 && (
          <section className="rounded-2xl bg-pine p-4 text-white">
            <p className="text-sm text-white/70">Total terkumpul</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">{rupiah(total)}</p>
            <p className="mt-1 text-xs text-white/70">dari {daftar.length} tujuan</p>
          </section>
        )}

        <details
          open={daftar.length === 0}
          className="group rounded-2xl bg-card ring-1 ring-border"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3.5 font-semibold [&::-webkit-details-marker]:hidden">
            Tambah tujuan baru
            <span className="text-2xl leading-none text-muted-foreground group-open:hidden">+</span>
          </summary>
          <div className="border-t px-4 py-4">
            <GoalForm action={tambahTujuan} tombol="Simpan tujuan" />
          </div>
        </details>

        {daftar.length === 0 ? (
          <p className="rounded-2xl bg-card p-4 text-sm text-muted-foreground ring-1 ring-border">
            Belum ada tujuan tabungan.
          </p>
        ) : (
          <ul className="space-y-3">
            {urut.map((g) => (
              <li key={g.id}>
                <GoalCard goal={g} terkumpul={terkumpul.get(g.id) ?? 0} hariIni={hariIni} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  )
}
