'use client'

import { useState } from 'react'
import { tambahBerulang, ubahBerulang } from '@/app/akun/berulang/actions'
import { MoneyInput } from '@/components/money-input'
import { fieldClass } from '@/lib/ui'

type Tipe = 'expense' | 'income'
type Frekuensi = 'monthly' | 'weekly'

type Initial = {
  id: string
  nama: string
  tipe: Tipe
  jumlah: number
  account_id: string
  category_id: string | null
  frekuensi: Frekuensi
  berikutnya: string
}

type Props = {
  accounts: { id: string; nama: string }[]
  categories: { id: string; nama: string; tipe: 'income' | 'expense' }[]
  today: string
  initial?: Initial
}

const TIPE: { value: Tipe; label: string; aktif: string }[] = [
  { value: 'expense', label: 'Pengeluaran', aktif: 'bg-expense text-white' },
  { value: 'income', label: 'Pemasukan', aktif: 'bg-income text-white' },
]

const FREKUENSI: { value: Frekuensi; label: string }[] = [
  { value: 'monthly', label: 'Bulanan' },
  { value: 'weekly', label: 'Mingguan' },
]

export function RecurringForm({ accounts, categories, today, initial }: Props) {
  const [tipe, setTipe] = useState<Tipe>(initial?.tipe ?? 'expense')
  const [frekuensi, setFrekuensi] = useState<Frekuensi>(initial?.frekuensi ?? 'monthly')

  return (
    <form action={initial ? ubahBerulang : tambahBerulang} className="space-y-4">
      <input type="hidden" name="tipe" value={tipe} />
      <input type="hidden" name="frekuensi" value={frekuensi} />
      {initial && <input type="hidden" name="id" value={initial.id} />}

      <div className="grid grid-cols-2 rounded-full bg-muted p-1">
        {TIPE.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setTipe(t.value)}
            className={`h-10 rounded-full text-sm font-semibold transition-colors ${
              tipe === t.value ? t.aktif : 'text-muted-foreground'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="b-nama" className="text-sm font-medium">Nama</label>
        <input
          id="b-nama"
          name="nama"
          required
          defaultValue={initial?.nama ?? ''}
          placeholder="Misalnya: Listrik PLN"
          className={fieldClass}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="b-jumlah" className="text-sm font-medium">Jumlah (Rp)</label>
        <MoneyInput id="b-jumlah" name="jumlah" defaultValue={initial?.jumlah} />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="b-akun" className="text-sm font-medium">Rekening</label>
        <select
          id="b-akun"
          name="account_id"
          required
          defaultValue={initial?.account_id ?? ''}
          className={fieldClass}
        >
          <option value="">Pilih rekening</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>{a.nama}</option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="b-kategori" className="text-sm font-medium">Kategori</label>
        <select
          key={tipe}
          id="b-kategori"
          name="category_id"
          defaultValue={initial?.tipe === tipe ? (initial.category_id ?? '') : ''}
          className={fieldClass}
        >
          <option value="">Tanpa kategori</option>
          {categories
            .filter((c) => c.tipe === tipe)
            .map((c) => (
              <option key={c.id} value={c.id}>{c.nama}</option>
            ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <span className="text-sm font-medium">Diulang</span>
        <div className="grid grid-cols-2 rounded-full bg-muted p-1">
          {FREKUENSI.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFrekuensi(f.value)}
              className={`h-10 rounded-full text-sm font-semibold transition-colors ${
                frekuensi === f.value ? 'bg-pine text-white' : 'text-muted-foreground'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="b-mulai" className="text-sm font-medium">
          {initial ? 'Jatuh tempo berikutnya' : 'Tanggal pertama'}
        </label>
        <input
          id="b-mulai"
          name="mulai"
          type="date"
          defaultValue={initial?.berikutnya ?? today}
          required
          className={fieldClass}
        />
        <p className="text-xs text-muted-foreground">
          {frekuensi === 'monthly'
            ? 'Dicatat tiap bulan di tanggal yang sama (menyesuaikan bulan yang lebih pendek).'
            : 'Dicatat tiap 7 hari di hari yang sama.'}{' '}
          Kalau tanggalnya sudah lewat, transaksi sejak tanggal itu ikut dicatat.
        </p>
      </div>

      <button className="h-12 w-full rounded-xl bg-pine font-semibold text-white">
        {initial ? 'Simpan perubahan' : 'Simpan aturan'}
      </button>
    </form>
  )
}
