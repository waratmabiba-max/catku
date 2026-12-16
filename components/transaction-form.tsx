'use client'

import { useActionState, useState } from 'react'
import { tambahTransaksi, ubahTransaksi } from '@/app/transaksi/actions'

type Tipe = 'expense' | 'income' | 'transfer'

type Initial = {
  id: string
  tipe: Tipe
  jumlah: number
  tanggal: string
  account_id: string
  category_id: string | null
  transfer_ke_id: string | null
  catatan: string | null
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
  { value: 'transfer', label: 'Transfer', aktif: 'bg-pine text-white' },
]

const fieldClass =
  'h-12 w-full rounded-xl border border-input bg-card px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring'

const formatAngka = (digits: string) =>
  digits ? new Intl.NumberFormat('id-ID').format(Number(digits)) : ''

export function TransactionForm({ accounts, categories, today, initial }: Props) {
  const [state, formAction, pending] = useActionState(
    initial ? ubahTransaksi : tambahTransaksi,
    undefined
  )
  const [tipe, setTipe] = useState<Tipe>(initial?.tipe ?? 'expense')
  const [jumlah, setJumlah] = useState(
    initial ? formatAngka(String(Math.round(initial.jumlah))) : ''
  )

  return (
    <form action={formAction} className="space-y-5 px-4 pb-32">
      <input type="hidden" name="tipe" value={tipe} />
      {initial && <input type="hidden" name="id" value={initial.id} />}

      {/* Jenis transaksi */}
      <div className="grid grid-cols-3 rounded-full bg-muted p-1">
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

      {/* Jumlah */}
      <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
        <label htmlFor="jumlah" className="text-sm text-muted-foreground">
          Jumlah
        </label>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-2xl font-semibold text-muted-foreground">Rp</span>
          <input
            id="jumlah"
            name="jumlah"
            inputMode="numeric"
            autoComplete="off"
            placeholder="0"
            required
            value={jumlah}
            onChange={(e) => setJumlah(formatAngka(e.target.value.replace(/\D/g, '')))}
            className="w-full bg-transparent text-4xl font-bold tabular-nums outline-none placeholder:text-muted-foreground/40"
          />
        </div>
      </div>

      {/* Detail */}
      <div className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="tanggal" className="text-sm font-medium">Tanggal</label>
          <input
            id="tanggal"
            name="tanggal"
            type="date"
            defaultValue={initial?.tanggal ?? today}
            required
            className={fieldClass}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="account_id" className="text-sm font-medium">
            {tipe === 'transfer' ? 'Dari rekening' : 'Rekening'}
          </label>
          <select
            id="account_id"
            name="account_id"
            defaultValue={initial?.account_id ?? ''}
            required
            className={fieldClass}
          >
            <option value="">Pilih rekening</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>{a.nama}</option>
            ))}
          </select>
        </div>

        {tipe === 'transfer' ? (
          <div className="space-y-1.5">
            <label htmlFor="transfer_ke_id" className="text-sm font-medium">Ke rekening</label>
            <select
              id="transfer_ke_id"
              name="transfer_ke_id"
              defaultValue={initial?.transfer_ke_id ?? ''}
              required
              className={fieldClass}
            >
              <option value="">Pilih rekening tujuan</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.nama}</option>
              ))}
            </select>
          </div>
        ) : (
          <div className="space-y-1.5">
            <label htmlFor="category_id" className="text-sm font-medium">Kategori</label>
            <select
              key={tipe}
              id="category_id"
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
        )}

        <div className="space-y-1.5">
          <label htmlFor="catatan" className="text-sm font-medium">Catatan (opsional)</label>
          <input
            id="catatan"
            name="catatan"
            placeholder="Misalnya: makan siang"
            defaultValue={initial?.catatan ?? ''}
            className={fieldClass}
          />
        </div>
      </div>

      {state?.error && (
        <p role="alert" className="rounded-xl bg-expense/10 px-3 py-2 text-sm text-expense">
          {state.error}
        </p>
      )}

      {/* Tombol simpan menempel di bawah layar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur">
        <div className="mx-auto max-w-lg">
          <button
            type="submit"
            disabled={pending}
            className="h-12 w-full rounded-xl bg-pine text-base font-semibold text-white disabled:opacity-60"
          >
            {pending ? 'Menyimpan...' : initial ? 'Simpan perubahan' : 'Simpan transaksi'}
          </button>
        </div>
      </div>
    </form>
  )
}
