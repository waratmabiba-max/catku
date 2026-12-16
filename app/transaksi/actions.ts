'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

type State = { error?: string } | undefined

type Payload = {
  tipe: 'income' | 'expense' | 'transfer'
  jumlah: number
  tanggal: string
  account_id: string
  category_id: string | null
  transfer_ke_id: string | null
  catatan: string | null
}

// Baca dan validasi isi form (dipakai untuk tambah dan ubah)
function bacaForm(formData: FormData): { error: string } | { data: Payload } {
  const tipe = String(formData.get('tipe'))
  const jumlah = Number(String(formData.get('jumlah')).replace(/\D/g, ''))
  const tanggal = String(formData.get('tanggal') || '')
  const account_id = String(formData.get('account_id') || '')
  const category_id = String(formData.get('category_id') || '') || null
  const transfer_ke_id = String(formData.get('transfer_ke_id') || '') || null
  const catatan = String(formData.get('catatan') || '').trim() || null

  if (tipe !== 'income' && tipe !== 'expense' && tipe !== 'transfer')
    return { error: 'Tipe transaksi tidak valid.' }
  if (!jumlah || jumlah <= 0) return { error: 'Jumlah harus lebih dari 0.' }
  if (!tanggal) return { error: 'Tanggal wajib diisi.' }
  if (!account_id) return { error: 'Pilih rekening.' }
  if (tipe === 'transfer') {
    if (!transfer_ke_id) return { error: 'Pilih rekening tujuan.' }
    if (transfer_ke_id === account_id)
      return { error: 'Rekening asal dan tujuan tidak boleh sama.' }
  }

  return {
    data: {
      tipe,
      jumlah,
      tanggal,
      account_id,
      category_id: tipe === 'transfer' ? null : category_id,
      transfer_ke_id: tipe === 'transfer' ? transfer_ke_id : null,
      catatan,
    },
  }
}

export async function tambahTransaksi(_prev: State, formData: FormData): Promise<State> {
  const hasil = bacaForm(formData)
  if ('error' in hasil) return { error: hasil.error }

  const supabase = await createClient()
  const { error } = await supabase.from('transactions').insert(hasil.data)
  if (error) return { error: 'Gagal menyimpan: ' + error.message }

  revalidatePath('/')
  revalidatePath('/transaksi')
  redirect('/transaksi')
}

export async function ubahTransaksi(_prev: State, formData: FormData): Promise<State> {
  const id = String(formData.get('id') || '')
  if (!id) return { error: 'ID transaksi tidak ditemukan.' }

  const hasil = bacaForm(formData)
  if ('error' in hasil) return { error: hasil.error }

  const supabase = await createClient()
  const { error } = await supabase.from('transactions').update(hasil.data).eq('id', id)
  if (error) return { error: 'Gagal menyimpan: ' + error.message }

  revalidatePath('/')
  revalidatePath('/transaksi')
  redirect('/transaksi')
}

export async function hapusTransaksi(formData: FormData) {
  const id = String(formData.get('id') || '')
  if (!id) return

  const supabase = await createClient()
  await supabase.from('transactions').delete().eq('id', id)

  revalidatePath('/')
  revalidatePath('/transaksi')
}
