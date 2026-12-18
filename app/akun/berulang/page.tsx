import Link from 'next/link'
import { Pause, Pencil, Play } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/page-header'
import { Notice } from '@/components/notice'
import { ConfirmDeleteButton } from '@/components/confirm-delete-button'
import { RecurringForm } from '@/components/recurring-form'
import { hariIniWib } from '@/lib/berulang'
import { rupiah, tanggalPendek } from '@/lib/format'
import { hapusBerulang, ubahStatusBerulang } from './actions'

function jadwal(frekuensi: 'weekly' | 'monthly', hari: number, berikutnya: string) {
  if (frekuensi === 'monthly') return `Setiap bulan tanggal ${hari}`
  const namaHari = new Date(`${berikutnya}T00:00:00Z`).toLocaleDateString('id-ID', {
    weekday: 'long',
    timeZone: 'UTC',
  })
  return `Setiap minggu hari ${namaHari}`
}

export default async function BerulangPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>
}) {
  const { error, ok } = await searchParams

  const supabase = await createClient()
  const [{ data: aturan }, { data: accounts }, { data: categories }] = await Promise.all([
    supabase
      .from('recurring_transactions')
      .select('*')
      .order('aktif', { ascending: false })
      .order('berikutnya'),
    supabase.from('accounts').select('id, nama').order('nama'),
    supabase.from('categories').select('id, nama, tipe').order('nama'),
  ])

  const namaRekening = new Map(accounts?.map((a) => [a.id, a.nama] as const))
  const namaKategori = new Map(categories?.map((c) => [c.id, c.nama] as const))

  return (
    <main>
      <PageHeader title="Transaksi berulang" backHref="/akun" />

      <div className="space-y-5 px-4">
        <Notice error={error} ok={ok} />

        <p className="text-sm text-muted-foreground">
          Tagihan atau pemasukan rutin dicatat otomatis saat aplikasi dibuka pada atau setelah
          tanggal jatuh temponya.
        </p>

        <details
          open={!aturan?.length}
          className="group rounded-2xl bg-card ring-1 ring-border"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3.5 font-semibold [&::-webkit-details-marker]:hidden">
            Tambah aturan baru
            <span className="text-2xl leading-none text-muted-foreground group-open:hidden">+</span>
          </summary>
          <div className="border-t px-4 py-4">
            <RecurringForm
              accounts={accounts ?? []}
              categories={categories ?? []}
              today={hariIniWib()}
            />
          </div>
        </details>

        <section className="space-y-2">
          <h2 className="px-1 text-sm font-semibold text-muted-foreground">Aturan Anda</h2>

          {!aturan?.length ? (
            <p className="rounded-2xl bg-card p-4 text-sm text-muted-foreground ring-1 ring-border">
              Belum ada transaksi berulang.
            </p>
          ) : (
            <ul className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-border">
              {aturan.map((b) => (
                <li key={b.id} className={`space-y-3 px-4 py-3.5 ${b.aktif ? '' : 'opacity-60'}`}>
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate font-semibold">{b.nama}</p>
                    <p
                      className={`shrink-0 font-bold tabular-nums ${
                        b.tipe === 'income' ? 'text-income' : 'text-expense'
                      }`}
                    >
                      {b.tipe === 'income' ? '+' : '-'}
                      {rupiah(Number(b.jumlah))}
                    </p>
                  </div>

                  <div className="space-y-0.5 text-xs text-muted-foreground">
                    <p>{jadwal(b.frekuensi, b.hari, b.berikutnya)}</p>
                    <p>
                      {b.aktif ? `Berikutnya ${tanggalPendek(b.berikutnya)}` : 'Sedang dijeda'}
                    </p>
                    <div className="flex gap-3">
                      <span>{namaRekening.get(b.account_id)}</span>
                      <span>
                        {b.category_id ? namaKategori.get(b.category_id) : 'Tanpa kategori'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-5">
                    <Link
                      href={`/akun/berulang/${b.id}/edit`}
                      className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-pine"
                    >
                      <Pencil className="size-4" />
                      Edit
                    </Link>

                    <form action={ubahStatusBerulang}>
                      <input type="hidden" name="id" value={b.id} />
                      <input type="hidden" name="aktif" value={b.aktif ? '0' : '1'} />
                      <button className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-pine">
                        {b.aktif ? <Pause className="size-4" /> : <Play className="size-4" />}
                        {b.aktif ? 'Jeda' : 'Aktifkan'}
                      </button>
                    </form>

                    <ConfirmDeleteButton
                      action={hapusBerulang}
                      id={b.id}
                      label="Hapus"
                      pesan={`Hapus aturan "${b.nama}"? Transaksi yang sudah tercatat tetap ada.`}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}
