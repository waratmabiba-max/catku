'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { validBulan } from '@/lib/bulan'

type State = { error?: string } | undefined

export async function simpanAnggaran(_prev: State, formData: FormData): Promise<State> {
  const bulan = validBulan(String(formData.get('bulan') || ''))
  const awal = `${bulan}-01`

  const simpan: { category_id: string; bulan: string; batas: number }[] = []
  const hapus: string[] = []

  for (const [key, value] of formData.entries()) {
    if (!key.startsWith('batas_')) continue
    const category_id = key.slice('batas_'.length)
    const batas = Number(String(value).replace(/\D/g, ''))

    if (batas > 0) simpan.push({ category_id, bulan: awal, batas })
    else hapus.push(category_id) // kosong atau 0 = anggaran dihapus
  }

  const supabase = await createClient()

  if (simpan.length > 0) {
    const { error } = await supabase
      .from('budgets')
      .upsert(simpan, { onConflict: 'category_id,bulan' })
    if (error) return { error: 'Gagal menyimpan: ' + error.message }
  }

  if (hapus.length > 0) {
    const { error } = await supabase
      .from('budgets')
      .delete()
      .eq('bulan', awal)
      .in('category_id', hapus)
    if (error) return { error: 'Gagal menyimpan: ' + error.message }
  }

  revalidatePath('/anggaran')
  redirect(`/anggaran?bulan=${bulan}`)
}
