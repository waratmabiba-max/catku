'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

const B = '/akun/berulang'
const TIPE = ['income', 'expense'] as const
const FREKUENSI = ['monthly', 'weekly'] as const
const FORMAT_TANGGAL = /^\d{4}-\d{2}-\d{2}$/

function balik(error?: string, ok?: string): never {
  const query = error
    ? `?error=${encodeURIComponent(error)}`
    : ok
      ? `?ok=${encodeURIComponent(ok)}`
      : ''
  redirect(B + query)
}

const teks = (f: FormData, k: string) => String(f.get(k) || '').trim()
const angka = (f: FormData, k: string) =>
  Number(String(f.get(k) || '').replace(/\D/g, '')) || 0

const hariIni = () =>
  new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' })

function tambahHari(iso: string, n: number) {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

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
  const today = hariIni()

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

export async function tambahBerulang(formData: FormData) {
  const nama = teks(formData, 'nama')
  const tipe = TIPE.find((t) => t === teks(formData, 'tipe'))
  const frekuensi = FREKUENSI.find((f) => f === teks(formData, 'frekuensi'))
  const jumlah = angka(formData, 'jumlah')
  const account_id = teks(formData, 'account_id')
  const category_id = teks(formData, 'category_id') || null
  const mulai = teks(formData, 'mulai')

  if (!nama) return balik('Nama wajib diisi.')
  if (!tipe) return balik('Pilih jenis transaksi.')
  if (!frekuensi) return balik('Pilih jadwal pengulangan.')
  if (jumlah <= 0) return balik('Jumlah harus lebih dari 0.')
  if (!account_id) return balik('Pilih rekening.')
  if (!FORMAT_TANGGAL.test(mulai)) return balik('Tanggal pertama tidak valid.')

  const supabase = await createClient()
  const { error } = await supabase.from('recurring_transactions').insert({
    nama,
    tipe,
    frekuensi,
    jumlah,
    account_id,
    category_id,
    hari: Number(mulai.slice(8, 10)),
    berikutnya: mulai,
  })
  if (error) return balik('Gagal menyimpan: ' + error.message)

  // Langsung catat yang sudah jatuh tempo (jika tanggal pertama hari ini atau sebelumnya)
  await supabase.rpc('proses_transaksi_berulang')

  revalidatePath('/', 'layout')
  return balik(undefined, 'Transaksi berulang ditambahkan.')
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
