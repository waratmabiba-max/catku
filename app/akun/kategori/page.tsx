import { ChevronDown } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/page-header'
import { Notice } from '@/components/notice'
import { ConfirmDeleteButton } from '@/components/confirm-delete-button'
import { fieldClass } from '@/lib/ui'
import { hapusKategori, tambahKategori, ubahKategori } from '../actions'

type Kat = { id: string; nama: string }

function Daftar({ judul, items }: { judul: string; items: Kat[] }) {
  return (
    <section className="space-y-2">
      <h2 className="px-1 text-sm font-semibold text-muted-foreground">{judul}</h2>

      {items.length === 0 ? (
        <p className="rounded-2xl bg-card p-4 text-sm text-muted-foreground ring-1 ring-border">
          Belum ada kategori.
        </p>
      ) : (
        <ul className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          {items.map((c) => (
            <li key={c.id}>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3.5 [&::-webkit-details-marker]:hidden">
                  <span className="font-medium">{c.nama}</span>
                  <ChevronDown className="size-5 text-muted-foreground transition-transform group-open:rotate-180" />
                </summary>

                <div className="space-y-3 border-t bg-muted/40 px-4 py-3">
                  <form action={ubahKategori} className="flex gap-2">
                    <input type="hidden" name="id" value={c.id} />
                    <input name="nama" defaultValue={c.nama} required className={fieldClass} />
                    <button className="h-12 shrink-0 rounded-xl bg-pine px-4 font-semibold text-white">
                      Simpan
                    </button>
                  </form>

                  <ConfirmDeleteButton
                    action={hapusKategori}
                    id={c.id}
                    label="Hapus kategori"
                    pesan={`Hapus kategori "${c.nama}"? Transaksi yang memakainya akan menjadi "Tanpa kategori" dan anggarannya ikut terhapus.`}
                  />
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default async function KategoriPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>
}) {
  const { error, ok } = await searchParams

  const supabase = await createClient()
  const { data: categories } = await supabase
    .from('categories')
    .select('id, nama, tipe')
    .order('nama')

  const pengeluaran = (categories ?? []).filter((c) => c.tipe === 'expense')
  const pemasukan = (categories ?? []).filter((c) => c.tipe === 'income')

  return (
    <main>
      <PageHeader title="Kategori" backHref="/akun" />

      <div className="space-y-5 px-4">
        <Notice error={error} ok={ok} />

        <form
          action={tambahKategori}
          className="space-y-3 rounded-2xl bg-card p-4 ring-1 ring-border"
        >
          <h2 className="font-semibold">Tambah kategori</h2>

          <div className="grid grid-cols-2 rounded-full bg-muted p-1">
            <label className="cursor-pointer">
              <input type="radio" name="tipe" value="expense" defaultChecked className="peer sr-only" />
              <span className="grid h-10 place-items-center rounded-full text-sm font-semibold text-muted-foreground peer-checked:bg-expense peer-checked:text-white">
                Pengeluaran
              </span>
            </label>
            <label className="cursor-pointer">
              <input type="radio" name="tipe" value="income" className="peer sr-only" />
              <span className="grid h-10 place-items-center rounded-full text-sm font-semibold text-muted-foreground peer-checked:bg-income peer-checked:text-white">
                Pemasukan
              </span>
            </label>
          </div>

          <input name="nama" required placeholder="Misalnya: Cicilan" className={fieldClass} />

          <button className="h-12 w-full rounded-xl bg-pine font-semibold text-white">
            Tambah
          </button>
        </form>

        <Daftar judul="Kategori pengeluaran" items={pengeluaran} />
        <Daftar judul="Kategori pemasukan" items={pemasukan} />
      </div>
    </main>
  )
}
