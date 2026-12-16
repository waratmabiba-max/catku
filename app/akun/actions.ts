'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

const TIPE_KATEGORI = ['income', 'expense'] as const
const TIPE_REKENING = ['cash', 'bank', 'ewallet', 'kartu_kredit'] as const

const K = '/akun/kategori'
const R = '/akun/rekening'

function balik(path: string, error?: string, ok?: string): never {
  const query = error
    ? `?error=${encodeURIComponent(error)}`
    : ok
      ? `?ok=${encodeURIComponent(ok)}`
      : ''
  redirect(path + query)
}

const teks = (f: FormData, k: string) => String(f.get(k) || '').trim()
const angka = (f: FormData, k: string) =>
  Number(String(f.get(k) || '').replace(/\D/g, '')) || 0

/* ---------- Kategori ---------- */

export async function tambahKategori(formData: FormData) {
  const nama = teks(formData, 'nama')
  const tipe = TIPE_KATEGORI.find((t) => t === teks(formData, 'tipe'))
  if (!nama) return balik(K, 'Nama kategori wajib diisi.')
  if (!tipe) return balik(K, 'Pilih jenis kategori.')

  const supabase = await createClient()
  const { error } = await supabase.from('categories').insert({ nama, tipe })
  if (error) return balik(K, 'Gagal menambah kategori: ' + error.message)

  revalidatePath('/', 'layout')
  return balik(K, undefined, 'Kategori ditambahkan.')
}

export async function ubahKategori(formData: FormData) {
  const id = teks(formData, 'id')
  const nama = teks(formData, 'nama')
  if (!id || !nama) return balik(K, 'Nama kategori wajib diisi.')

  const supabase = await createClient()
  const { error } = await supabase.from('categories').update({ nama }).eq('id', id)
  if (error) return balik(K, 'Gagal menyimpan: ' + error.message)

  revalidatePath('/', 'layout')
  return balik(K, undefined, 'Kategori disimpan.')
}

export async function hapusKategori(formData: FormData) {
  const id = teks(formData, 'id')
  if (!id) return balik(K, 'Kategori tidak ditemukan.')

  const supabase = await createClient()
  const { error } = await supabase.from('categories').delete().eq('id', id)
  if (error) return balik(K, 'Gagal menghapus: ' + error.message)

  revalidatePath('/', 'layout')
  return balik(K, undefined, 'Kategori dihapus.')
}

/* ---------- Rekening ---------- */

export async function tambahRekening(formData: FormData) {
  const nama = teks(formData, 'nama')
  const tipe = TIPE_REKENING.find((t) => t === teks(formData, 'tipe'))
  const saldo_awal = angka(formData, 'saldo_awal')
  const owner_id = teks(formData, 'owner_id') || null
  if (!nama) return balik(R, 'Nama rekening wajib diisi.')
  if (!tipe) return balik(R, 'Pilih jenis rekening.')

  const supabase = await createClient()
  const { error } = await supabase
    .from('accounts')
    .insert({ nama, tipe, saldo_awal, owner_id })
  if (error) return balik(R, 'Gagal menambah rekening: ' + error.message)

  revalidatePath('/', 'layout')
  return balik(R, undefined, 'Rekening ditambahkan.')
}

export async function ubahRekening(formData: FormData) {
  const id = teks(formData, 'id')
  const nama = teks(formData, 'nama')
  const tipe = TIPE_REKENING.find((t) => t === teks(formData, 'tipe'))
  const saldo_awal = angka(formData, 'saldo_awal')
  const owner_id = teks(formData, 'owner_id') || null
  if (!id || !nama) return balik(R, 'Nama rekening wajib diisi.')
  if (!tipe) return balik(R, 'Pilih jenis rekening.')

  const supabase = await createClient()
  const { error } = await supabase
    .from('accounts')
    .update({ nama, tipe, saldo_awal, owner_id })
    .eq('id', id)
  if (error) return balik(R, 'Gagal menyimpan: ' + error.message)

  revalidatePath('/', 'layout')
  return balik(R, undefined, 'Rekening disimpan.')
}

export async function hapusRekening(formData: FormData) {
  const id = teks(formData, 'id')
  if (!id) return balik(R, 'Rekening tidak ditemukan.')

  const supabase = await createClient()
  const { error } = await supabase.from('accounts').delete().eq('id', id)
  if (error) {
    // 23503 = masih direferensikan oleh transaksi
    if (error.code === '23503')
      return balik(R, 'Rekening ini masih dipakai transaksi, jadi tidak bisa dihapus.')
    return balik(R, 'Gagal menghapus: ' + error.message)
  }

  revalidatePath('/', 'layout')
  return balik(R, undefined, 'Rekening dihapus.')
}
