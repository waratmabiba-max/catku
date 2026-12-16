import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/page-header'
import { TransactionForm } from '@/components/transaction-form'

export default async function EditTransaksiPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: transaksi }, { data: accounts }, { data: categories }] =
    await Promise.all([
      supabase.from('transactions').select('*').eq('id', id).single(),
      supabase.from('accounts').select('id, nama').order('nama'),
      supabase.from('categories').select('id, nama, tipe').order('nama'),
    ])

  if (!transaksi) notFound()

  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' })

  return (
    <main>
      <PageHeader title="Edit transaksi" backHref="/transaksi" />
      <TransactionForm
        accounts={accounts ?? []}
        categories={categories ?? []}
        today={today}
        initial={{
          id: transaksi.id,
          tipe: transaksi.tipe,
          jumlah: Number(transaksi.jumlah),
          tanggal: transaksi.tanggal,
          account_id: transaksi.account_id,
          category_id: transaksi.category_id,
          transfer_ke_id: transaksi.transfer_ke_id,
          catatan: transaksi.catatan,
        }}
      />
    </main>
  )
}
