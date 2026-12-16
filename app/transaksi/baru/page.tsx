import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/page-header'
import { TransactionForm } from '@/components/transaction-form'

export default async function TransaksiBaruPage() {
  const supabase = await createClient()

  const [{ data: accounts }, { data: categories }] = await Promise.all([
    supabase.from('accounts').select('id, nama').order('nama'),
    supabase.from('categories').select('id, nama, tipe').order('nama'),
  ])

  const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' })

  return (
    <main>
      <PageHeader title="Transaksi baru" backHref="/transaksi" />
      <TransactionForm
        accounts={accounts ?? []}
        categories={categories ?? []}
        today={today}
      />
    </main>
  )
}
