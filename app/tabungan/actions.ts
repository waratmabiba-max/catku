'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { rupiah } from '@/lib/format'
import { ambilTerkumpul } from '@/lib/tabungan'

const DAFTAR = '/tabungan'
const AKSI = ['deposit', 'withdraw'] as const
const FORMAT_TANGGAL = /^\d{4}-\d{2}-\d{2}$/

function kirim(path: string, error?: string, ok?: string): never {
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

/* ---------- Tujuan ---------- */

export async function tambahTujuan(formData: FormData) {
  const nama = teks(formData, 'nama')
  const target = angka(formData, 'target')
  const tenggat = teks(formData, 'tenggat') || null

  if (!nama) return kirim(DAFTAR, 'Nama tujuan wajib diisi.')
  if (target <= 0) return kirim(DAFTAR, 'Target harus lebih dari 0.')
  if (tenggat && !FORMAT_TANGGAL.test(tenggat)) return kirim(DAFTAR, 'Tenggat tidak valid.')

  const supabase = await createClient()
  const { error } = await supabase.from('savings_goals').insert({ nama, target, tenggat })
  if (error) return kirim(DAFTAR, 'Gagal menyimpan: ' + error.message)

  revalidatePath('/', 'layout')
  return kirim(DAFTAR, undefined, 'Tujuan ditambahkan.')
}

export async function ubahTujuan(formData: FormData) {
  const id = teks(formData, 'id')
  if (!id) return kirim(DAFTAR, 'Tujuan tidak ditemukan.')

  const jalur = `${DAFTAR}/${id}`
  const nama = teks(formData, 'nama')
  const target = angka(formData, 'target')
  const tenggat = teks(formData, 'tenggat') || null

  if (!nama) return kirim(jalur, 'Nama tujuan wajib diisi.')
  if (target <= 0) return kirim(jalur, 'Target harus lebih dari 0.')
  if (tenggat && !FORMAT_TANGGAL.test(tenggat)) return kirim(jalur, 'Tenggat tidak valid.')

  const supabase = await createClient()
  const { error } = await supabase
    .from('savings_goals')
    .update({ nama, target, tenggat })
    .eq('id', id)
  if (error) return kirim(jalur, 'Gagal menyimpan: ' + error.message)

  revalidatePath('/', 'layout')
  return kirim(jalur, undefined, 'Perubahan disimpan.')
}

export async function hapusTujuan(formData: FormData) {
  const id = teks(formData, 'id')
  if (!id) return kirim(DAFTAR, 'Tujuan tidak ditemukan.')

  const supabase = await createClient()
  const { error } = await supabase.from('savings_goals').delete().eq('id', id)
  if (error) return kirim(`${DAFTAR}/${id}`, 'Gagal menghapus: ' + error.message)

  revalidatePath('/', 'layout')
  return kirim(DAFTAR, undefined, 'Tujuan dihapus.')
}

/* ---------- Setoran dan penarikan ---------- */

export async function tambahSetoran(formData: FormData) {
  const id = teks(formData, 'id')
  if (!id) return kirim(DAFTAR, 'Tujuan tidak ditemukan.')

  const jalur = `${DAFTAR}/${id}`
  const aksi = AKSI.find((a) => a === teks(formData, 'aksi'))
  const jumlah = angka(formData, 'jumlah')
  const tanggal = teks(formData, 'tanggal')
  const catatan = teks(formData, 'catatan') || null

  if (!aksi) return kirim(jalur, 'Pilih setor atau tarik.')
  if (jumlah <= 0) return kirim(jalur, 'Jumlah harus lebih dari 0.')
  if (!FORMAT_TANGGAL.test(tanggal)) return kirim(jalur, 'Tanggal tidak valid.')

  const supabase = await createClient()

  if (aksi === 'withdraw') {
    const tersedia = (await ambilTerkumpul(supabase, id)).get(id) ?? 0
    if (jumlah > tersedia) {
      return kirim(jalur, `Penarikan melebihi dana yang terkumpul (${rupiah(tersedia)}).`)
    }
  }

  const { error } = await supabase
    .from('savings_entries')
    .insert({ goal_id: id, tipe: aksi, jumlah, tanggal, catatan })
  if (error) return kirim(jalur, 'Gagal menyimpan: ' + error.message)

  revalidatePath('/', 'layout')
  return kirim(jalur, undefined, aksi === 'deposit' ? 'Setoran dicatat.' : 'Penarikan dicatat.')
}

export async function hapusSetoran(formData: FormData) {
  const id = teks(formData, 'id')
  if (!id) return kirim(DAFTAR, 'Data tidak ditemukan.')

  const supabase = await createClient()

  const { data: entri } = await supabase
    .from('savings_entries')
    .select('goal_id, tipe, jumlah')
    .eq('id', id)
    .maybeSingle()
  if (!entri) return kirim(DAFTAR, 'Data tidak ditemukan.')

  const jalur = `${DAFTAR}/${entri.goal_id}`

  // Menghapus setoran tidak boleh membuat dana tujuan menjadi minus
  if (entri.tipe === 'deposit') {
    const total = (await ambilTerkumpul(supabase, entri.goal_id)).get(entri.goal_id) ?? 0
    if (total - Number(entri.jumlah) < 0) {
      return kirim(
        jalur,
        'Setoran ini tidak bisa dihapus karena sebagian dananya sudah ditarik.'
      )
    }
  }

  const { error } = await supabase.from('savings_entries').delete().eq('id', id)
  if (error) return kirim(jalur, 'Gagal menghapus: ' + error.message)

  revalidatePath('/', 'layout')
  return kirim(jalur, undefined, 'Catatan dihapus.')
}
