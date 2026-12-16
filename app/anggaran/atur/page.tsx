import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/page-header'
import { BudgetForm } from '@/components/budget-form'
import { geser, labelBulan, validBulan } from '@/lib/bulan'

export default async function AturAnggaranPage({
  searchParams,
}: {
  searchParams: Promise<{ bulan?: string }>
}) {
  const { bulan: bulanParam } = await searchParams
  const bulan = validBulan(bulanParam)
  const awal = `${bulan}-01`
  const lalu = `${geser(bulan, -1)}-01`

  const supabase = await createClient()

  const [{ data: categories }, { data: budgetsIni }, { data: budgetsLalu }] =
    await Promise.all([
      supabase.from('categories').select('id, nama').eq('tipe', 'expense').order('nama'),
      supabase.from('budgets').select('category_id, batas').eq('bulan', awal),
      supabase.from('budgets').select('category_id, batas').eq('bulan', lalu),
    ])

  const keRecord = (rows: { category_id: string; batas: number }[] | null) =>
    Object.fromEntries((rows ?? []).map((b) => [b.category_id, Number(b.batas)]))

  return (
    <main>
      <PageHeader title="Atur anggaran" backHref={`/anggaran?bulan=${bulan}`} />
      <p className="-mt-2 px-4 pb-4 text-sm text-muted-foreground">{labelBulan(bulan)}</p>

      {!categories?.length ? (
        <p className="px-4 text-sm text-muted-foreground">
          Belum ada kategori pengeluaran.
        </p>
      ) : (
        <BudgetForm
          bulan={bulan}
          categories={categories}
          awal={keRecord(budgetsIni)}
          lalu={keRecord(budgetsLalu)}
        />
      )}
    </main>
  )
}
