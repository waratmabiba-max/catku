import { notFound } from 'next/navigation'
import { ArrowDownLeft, ArrowUpRight, CircleCheck } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { ConfirmDeleteButton } from '@/components/confirm-delete-button'
import { GoalForm } from '@/components/goal-form'
import { MoneyInput } from '@/components/money-input'
import { Notice } from '@/components/notice'
import { PageHeader } from '@/components/page-header'
import { hariIniWib } from '@/lib/berulang'
import { rupiah, tanggalPendek } from '@/lib/format'
import { ambilTerkumpul, hitungProgres } from '@/lib/tabungan'
import { fieldClass } from '@/lib/ui'
import { hapusSetoran, hapusTujuan, tambahSetoran, ubahTujuan } from '../actions'

export default async function DetailTabunganPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ error?: string; ok?: string }>
}) {
  const { id } = await params
  const { error, ok } = await searchParams

  const supabase = await createClient()

  const [{ data: goal }, { data: entri }, { data: profiles }, terkumpulMap] = await Promise.all([
    supabase.from('savings_goals').select('*').eq('id', id).maybeSingle(),
    supabase
      .from('savings_entries')
      .select('*')
      .eq('goal_id', id)
      .order('tanggal', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(50),
    supabase.from('profiles').select('id, nama'),
    ambilTerkumpul(supabase, id),
  ])

  if (!goal) notFound()

  const hariIni = hariIniWib()
  const target = Number(goal.target)
  const terkumpul = terkumpulMap.get(id) ?? 0
  const p = hitungProgres(target, terkumpul, goal.tenggat, hariIni)
  const warna = p.tercapai ? 'bg-income' : p.terlambat ? 'bg-expense' : 'bg-pine'
  const namaOrang = new Map(profiles?.map((x) => [x.id, x.nama] as const))

  return (
    <main>
      <PageHeader title={goal.nama} backHref="/tabungan" />

      <div className="space-y-5 px-4 pb-6">
        <Notice error={error} ok={ok} />

        {/* Progres */}
        <section className="space-y-3 rounded-2xl bg-card p-4 ring-1 ring-border">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">Terkumpul</p>
            {p.tercapai ? (
              <span className="flex items-center gap-1 text-sm font-semibold text-income">
                <CircleCheck className="size-4" />
                Tercapai
              </span>
            ) : (
              <span className="text-sm font-bold tabular-nums">{Math.floor(p.persen)}%</span>
            )}
          </div>

          <p className="text-3xl font-bold tabular-nums">{rupiah(terkumpul)}</p>

          <div className="h-2.5 overflow-hidden rounded-full bg-muted">
            <div className={`h-full rounded-full ${warna}`} style={{ width: `${p.persen}%` }} />
          </div>

          <p className="text-sm text-muted-foreground">
            dari target{' '}
            <span className="font-semibold tabular-nums text-foreground">{rupiah(target)}</span>
          </p>

          {!p.tercapai && (
            <div className="space-y-0.5 border-t pt-3 text-sm">
              <p>
                Sisa <span className="font-semibold tabular-nums">{rupiah(p.sisa)}</span>
              </p>
              {goal.tenggat && (
                <p className={p.terlambat ? 'font-semibold text-expense' : 'text-muted-foreground'}>
                  {p.terlambat ? 'Lewat tenggat ' : 'Tenggat '}
                  {tanggalPendek(goal.tenggat)}
                </p>
              )}
              {p.perBulan !== null && (
                <p className="text-muted-foreground">
                  Perlu menabung sekitar {rupiah(Math.ceil(p.perBulan / 1000) * 1000)} per bulan
                </p>
              )}
            </div>
          )}
        </section>

        {/* Setor atau tarik */}
        <form
          action={tambahSetoran}
          className="space-y-3 rounded-2xl bg-card p-4 ring-1 ring-border"
        >
          <input type="hidden" name="id" value={goal.id} />
          <h2 className="font-semibold">Setor atau tarik dana</h2>

          <div className="space-y-1.5">
            <label htmlFor="s-jumlah" className="text-sm font-medium">Jumlah (Rp)</label>
            <MoneyInput id="s-jumlah" name="jumlah" />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="s-tanggal" className="text-sm font-medium">Tanggal</label>
            <input
              id="s-tanggal"
              name="tanggal"
              type="date"
              defaultValue={hariIni}
              required
              className={fieldClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="s-catatan" className="text-sm font-medium">Catatan (opsional)</label>
            <input
              id="s-catatan"
              name="catatan"
              placeholder="Misalnya: sisa gaji bulan ini"
              className={fieldClass}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              name="aksi"
              value="deposit"
              className="h-12 rounded-xl bg-pine font-semibold text-white"
            >
              Setor
            </button>
            <button
              name="aksi"
              value="withdraw"
              className="h-12 rounded-xl border border-input bg-card font-semibold"
            >
              Tarik
            </button>
          </div>

          <p className="text-xs text-muted-foreground">
            Setoran dan penarikan di sini hanya catatan untuk tujuan ini dan tidak mengubah saldo
            rekening. Untuk memindahkan uang sungguhan, pakai transaksi Transfer.
          </p>
        </form>

        {/* Riwayat */}
        <section className="space-y-2">
          <h2 className="px-1 text-sm font-semibold text-muted-foreground">Riwayat</h2>

          {!entri?.length ? (
            <p className="rounded-2xl bg-card p-4 text-sm text-muted-foreground ring-1 ring-border">
              Belum ada setoran.
            </p>
          ) : (
            <ul className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-border">
              {entri.map((e) => {
                const masuk = e.tipe === 'deposit'
                const Icon = masuk ? ArrowDownLeft : ArrowUpRight

                return (
                  <li key={e.id} className="flex gap-3 px-4 py-3">
                    <span
                      className={`mt-0.5 grid size-10 shrink-0 place-items-center rounded-full ${
                        masuk ? 'bg-income/10 text-income' : 'bg-expense/10 text-expense'
                      }`}
                    >
                      <Icon className="size-5" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="font-semibold">{masuk ? 'Setoran' : 'Penarikan'}</p>
                        <p
                          className={`shrink-0 font-bold tabular-nums ${
                            masuk ? 'text-income' : 'text-expense'
                          }`}
                        >
                          {masuk ? '+' : '-'}
                          {rupiah(Number(e.jumlah))}
                        </p>
                      </div>

                      {e.catatan && <p className="truncate text-sm">{e.catatan}</p>}

                      <div className="flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                        <span>{tanggalPendek(e.tanggal)}</span>
                        <span>oleh {namaOrang.get(e.dicatat_oleh)}</span>
                      </div>

                      <ConfirmDeleteButton
                        action={hapusSetoran}
                        id={e.id}
                        label="Hapus"
                        pesan="Hapus catatan ini?"
                      />
                    </div>
                  </li>
                )
              })}
            </ul>
          )}

          {(entri?.length ?? 0) >= 50 && (
            <p className="px-1 text-xs text-muted-foreground">Menampilkan 50 catatan terbaru.</p>
          )}
        </section>

        {/* Ubah dan hapus tujuan */}
        <details className="group rounded-2xl bg-card ring-1 ring-border">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3.5 font-semibold [&::-webkit-details-marker]:hidden">
            Ubah tujuan
            <span className="text-2xl leading-none text-muted-foreground group-open:hidden">+</span>
          </summary>
          <div className="space-y-4 border-t px-4 py-4">
            <GoalForm
              action={ubahTujuan}
              tombol="Simpan perubahan"
              initial={{
                id: goal.id,
                nama: goal.nama,
                target,
                tenggat: goal.tenggat,
              }}
            />
            <ConfirmDeleteButton
              action={hapusTujuan}
              id={goal.id}
              label="Hapus tujuan"
              pesan={`Hapus tujuan "${goal.nama}"? Seluruh riwayat setorannya ikut terhapus.`}
            />
          </div>
        </details>
      </div>
    </main>
  )
}
