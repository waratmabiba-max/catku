'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { hariIniWib, tambahHari } from '@/lib/berulang'

const B = '/akun/berulang'
const TIPE = ['income', 'expense'] as const
const FREKUENSI = ['monthly', 'weekly'] as const
const FORMAT_TANGGAL = /^\d{4}-\d{2}-\d{2}$/

function kirim(path: string, error?: string, ok?: string): never {
  const query = error
    ? `?error=${encodeURIComponent(error)}`
    : ok
      ? `?ok=${encodeURIComponent(ok)}`
      : ''
  redirect(path + query)
}

const balik = (error?: string, ok?: string): never => kirim(B, error, ok)

const teks = (f: FormData, k: string) => String(f.get(k) || '').trim()
const angka = (f: FormData, k: string) =>
  Number(String(f.get(k) || '').replace(/\D/g, '')) || 0

function tanggalBulanan(tahun: number, bulan: number, hari: number) {
  const panjang = new Date(Date.UTC(tahun, bulan, 0)).getUTCDate()
  const h = Math.min(hari, panjang)
  return `${tahun}-${String(bulan).padStart(2, '0')}-${String(h).padStart(2, '0')}`
}

// Jatuh tempo pertama pada atau setelah hari ini (dipakai saat aturan diaktifkan lagi)
function jatuhTempoBerikutnya(
  frekuensi: 'weekly' | 'monthly',
  hari: number,
  berikutnya: string
) {
  const today = hariIniWib()

  if (frekuensi === 'weekly') {
    let d = berikutnya
    while (d < today) d = tambahHari(d, 7)
    return d
  }

  const [y0, m0] = today.slice(0, 7).split('-').map(Number)
  let kandidat = tanggalBulanan(y0, m0, hari)
  if (kandidat < today) {
    const m = m0 === 12 ? 1 : m0 + 1
    const y = m0 === 12 ? y0 + 1 : y0
    kandidat = tanggalBulanan(y, m, hari)
  }
  return kandidat
}

// Baca dan validasi isian form (dipakai untuk tambah dan ubah)
function bacaAturan(f: FormData) {
  const nama = teks(f, 'nama')
  const tipe = TIPE.find((t) => t === teks(f, 'tipe'))
  const frekuensi = FREKUENSI.find((x) => x === teks(f, 'frekuensi'))
  const jumlah = angka(f, 'jumlah')
  const account_id = teks(f, 'account_id')
  const category_id = teks(f, 'category_id') || null
  const mulai = teks(f, 'mulai')

  if (!nama) return { error: 'Nama wajib diisi.' }
  if (!tipe) return { error: 'Pilih jenis transaksi.' }
  if (!frekuensi) return { error: 'Pilih jadwal pengulangan.' }
  if (jumlah <= 0) return { error: 'Jumlah harus lebih dari 0.' }
  if (!account_id) return { error: 'Pilih rekening.' }
  if (!FORMAT_TANGGAL.test(mulai)) return { error: 'Tanggal tidak valid.' }

  return { data: { nama, tipe, frekuensi, jumlah, account_id, category_id, mulai } }
}

export async function tambahBerulang(formData: FormData) {
  const hasil = bacaAturan(formData)
  if ('error' in hasil) return balik(hasil.error)
  const d = hasil.data

  const supabase = await createClient()
  const { error } = await supabase.from('recurring_transactions').insert({
    nama: d.nama,
    tipe: d.tipe,
    frekuensi: d.frekuensi,
    jumlah: d.jumlah,
    account_id: d.account_id,
    category_id: d.category_id,
    hari: Number(d.mulai.slice(8, 10)),
    berikutnya: d.mulai,
  })
  if (error) return balik('Gagal menyimpan: ' + error.message)

  // Langsung catat yang sudah jatuh tempo (jika tanggal pertama hari ini atau sebelumnya)
  await supabase.rpc('proses_transaksi_berulang')

  revalidatePath('/', 'layout')
  return balik(undefined, 'Transaksi berulang ditambahkan.')
}

export async function ubahBerulang(formData: FormData) {
  const id = teks(formData, 'id')
  if (!id) return balik('Data tidak ditemukan.')

  const jalurEdit = `${B}/${id}/edit`

  const hasil = bacaAturan(formData)
  if ('error' in hasil) return kirim(jalurEdit, hasil.error)
  const d = hasil.data

  const supabase = await createClient()

  const { data: lama } = await supabase
    .from('recurring_transactions')
    .select('frekuensi, hari, berikutnya, aktif')
    .eq('id', id)
    .single()
  if (!lama) return balik('Data tidak ditemukan.')

  // Jadwal tidak berubah: pertahankan "tanggal ke-N" yang asli
  // (misalnya tanggal 31 yang sedang jatuh di tanggal 28 karena bulan pendek)
  const jadwalSama = lama.frekuensi === d.frekuensi && lama.berikutnya === d.mulai
  const hari = jadwalSama ? lama.hari : Number(d.mulai.slice(8, 10))

  const { error } = await supabase
    .from('recurring_transactions')
    .update({
      nama: d.nama,
      tipe: d.tipe,
      jumlah: d.jumlah,
      account_id: d.account_id,
      category_id: d.category_id,
      frekuensi: d.frekuensi,
      hari,
      berikutnya: d.mulai,
    })
    .eq('id', id)
  if (error) return kirim(jalurEdit, 'Gagal menyimpan: ' + error.message)

  // Kalau jatuh tempo digeser ke tanggal yang sudah lewat, langsung catat
  if (lama.aktif) await supabase.rpc('proses_transaksi_berulang')

  revalidatePath('/', 'layout')
  return balik(undefined, 'Perubahan disimpan. Berlaku untuk transaksi berikutnya.')
}

export async function ubahStatusBerulang(formData: FormData) {
  const id = teks(formData, 'id')
  const aktif = teks(formData, 'aktif') === '1'
  if (!id) return balik('Data tidak ditemukan.')

  const supabase = await createClient()

  if (!aktif) {
    const { error } = await supabase
      .from('recurring_transactions')
      .update({ aktif: false })
      .eq('id', id)
    if (error) return balik('Gagal menyimpan: ' + error.message)
  } else {
    // Saat diaktifkan lagi, lompati jadwal yang terlewat selama dijeda
    const { data: aturan } = await supabase
      .from('recurring_transactions')
      .select('frekuensi, hari, berikutnya')
      .eq('id', id)
      .single()
    if (!aturan) return balik('Data tidak ditemukan.')

    const berikutnya = jatuhTempoBerikutnya(
      aturan.frekuensi,
      aturan.hari,
      aturan.berikutnya
    )
    const { error } = await supabase
      .from('recurring_transactions')
      .update({ aktif: true, berikutnya })
      .eq('id', id)
    if (error) return balik('Gagal menyimpan: ' + error.message)

    await supabase.rpc('proses_transaksi_berulang')
  }

  revalidatePath('/', 'layout')
  return balik(undefined, aktif ? 'Diaktifkan kembali.' : 'Dijeda.')
}

export async function hapusBerulang(formData: FormData) {
  const id = teks(formData, 'id')
  if (!id) return balik('Data tidak ditemukan.')

  const supabase = await createClient()
  const { error } = await supabase.from('recurring_transactions').delete().eq('id', id)
  if (error) return balik('Gagal menghapus: ' + error.message)

  revalidatePath('/', 'layout')
  return balik(undefined, 'Dihapus. Transaksi yang sudah tercatat tetap ada.')
}
