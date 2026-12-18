import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/page-header'
import { Notice } from '@/components/notice'
import { RecurringForm } from '@/components/recurring-form'
import { hariIniWib } from '@/lib/berulang'

export default async function EditBerulangPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string }>
}) {
  const { id } = await params
  const { error } = await searchParams

  const supabase = await createClient()

  const [{ data: aturan }, { data: accounts }, { data: categories }] = await Promise.all([
    supabase.from('recurring_transactions').select('*').eq('id', id).single(),
    supabase.from('accounts').select('id, nama').order('nama'),
    supabase.from('categories').select('id, nama, tipe').order('nama'),
  ])

  if (!aturan) notFound()

  return (
    <main>
      <PageHeader title="Edit transaksi berulang" backHref="/akun/berulang" />

      <div className="space-y-4 px-4 pb-10">
        <Notice error={error} />

        <p className="text-sm text-muted-foreground">
          Perubahan hanya berlaku untuk transaksi berikutnya. Transaksi yang sudah tercatat
          tidak ikut berubah.
        </p>

        <RecurringForm
          accounts={accounts ?? []}
          categories={categories ?? []}
          today={hariIniWib()}
          initial={{
            id: aturan.id,
            nama: aturan.nama,
            tipe: aturan.tipe === 'income' ? 'income' : 'expense',
            jumlah: Number(aturan.jumlah),
            account_id: aturan.account_id,
            category_id: aturan.category_id,
            frekuensi: aturan.frekuensi,
            berikutnya: aturan.berikutnya,
          }}
        />
      </div>
    </main>
  )
}
