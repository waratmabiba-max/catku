import { ChevronDown } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { PageHeader } from '@/components/page-header'
import { Notice } from '@/components/notice'
import { ConfirmDeleteButton } from '@/components/confirm-delete-button'
import { MoneyInput } from '@/components/money-input'
import { fieldClass } from '@/lib/ui'
import { rupiah } from '@/lib/format'
import { hapusRekening, tambahRekening, ubahRekening } from '../actions'

const TIPE = [
  { value: 'cash', label: 'Tunai' },
  { value: 'bank', label: 'Bank' },
  { value: 'ewallet', label: 'E-wallet' },
  { value: 'kartu_kredit', label: 'Kartu kredit' },
]

const labelTipe = (v: string) => TIPE.find((t) => t.value === v)?.label ?? v

export default async function RekeningPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; ok?: string }>
}) {
  const { error, ok } = await searchParams

  const supabase = await createClient()
  const [{ data: accounts }, { data: saldo }, { data: profiles }] = await Promise.all([
    supabase.from('accounts').select('*').order('nama'),
    supabase.from('account_balances').select('id, saldo'),
    supabase.from('profiles').select('id, nama').order('nama'),
  ])

  const saldoMap = new Map<string, number>()
  for (const s of saldo ?? []) if (s.id) saldoMap.set(s.id, Number(s.saldo ?? 0))

  const namaOrang = new Map((profiles ?? []).map((p) => [p.id, p.nama] as const))

  return (
    <main>
      <PageHeader title="Rekening" backHref="/akun" />

      <div className="space-y-5 px-4">
        <Notice error={error} ok={ok} />

        {/* Tambah rekening */}
        <form
          action={tambahRekening}
          className="space-y-3 rounded-2xl bg-card p-4 ring-1 ring-border"
        >
          <h2 className="font-semibold">Tambah rekening</h2>

          <div className="space-y-1.5">
            <label htmlFor="nama-baru" className="text-sm font-medium">Nama</label>
            <input
              id="nama-baru"
              name="nama"
              required
              placeholder="Misalnya: BCA"
              className={fieldClass}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="tipe-baru" className="text-sm font-medium">Jenis</label>
            <select id="tipe-baru" name="tipe" defaultValue="bank" className={fieldClass}>
              {TIPE.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="saldo-baru" className="text-sm font-medium">Saldo awal (Rp)</label>
            <MoneyInput id="saldo-baru" name="saldo_awal" />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="owner-baru" className="text-sm font-medium">Pemilik</label>
            <select id="owner-baru" name="owner_id" defaultValue="" className={fieldClass}>
              <option value="">Bersama</option>
              {profiles?.map((p) => (
                <option key={p.id} value={p.id}>{p.nama}</option>
              ))}
            </select>
          </div>

          <button className="h-12 w-full rounded-xl bg-pine font-semibold text-white">
            Tambah rekening
          </button>
        </form>

        {/* Daftar rekening */}
        <section className="space-y-2">
          <h2 className="px-1 text-sm font-semibold text-muted-foreground">Rekening Anda</h2>

          {!accounts?.length ? (
            <p className="rounded-2xl bg-card p-4 text-sm text-muted-foreground ring-1 ring-border">
              Belum ada rekening.
            </p>
          ) : (
            <ul className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-border">
              {accounts.map((a) => (
                <li key={a.id}>
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3.5 [&::-webkit-details-marker]:hidden">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{a.nama}</span>
                        <span className="flex gap-3 text-xs text-muted-foreground">
                          <span>{labelTipe(a.tipe)}</span>
                          <span>{a.owner_id ? namaOrang.get(a.owner_id) : 'Bersama'}</span>
                        </span>
                      </span>
                      <span className="font-semibold tabular-nums">
                        {rupiah(saldoMap.get(a.id) ?? 0)}
                      </span>
                      <ChevronDown className="size-5 text-muted-foreground transition-transform group-open:rotate-180" />
                    </summary>

                    <div className="space-y-4 border-t bg-muted/40 px-4 py-4">
                      <form action={ubahRekening} className="space-y-3">
                        <input type="hidden" name="id" value={a.id} />

                        <div className="space-y-1.5">
                          <label htmlFor={`nama-${a.id}`} className="text-sm font-medium">Nama</label>
                          <input
                            id={`nama-${a.id}`}
                            name="nama"
                            defaultValue={a.nama}
                            required
                            className={fieldClass}
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label htmlFor={`tipe-${a.id}`} className="text-sm font-medium">Jenis</label>
                          <select
                            id={`tipe-${a.id}`}
                            name="tipe"
                            defaultValue={a.tipe}
                            className={fieldClass}
                          >
                            {TIPE.map((t) => (
                              <option key={t.value} value={t.value}>{t.label}</option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label htmlFor={`saldo-${a.id}`} className="text-sm font-medium">
                            Saldo awal (Rp)
                          </label>
                          <MoneyInput
                            id={`saldo-${a.id}`}
                            name="saldo_awal"
                            defaultValue={Number(a.saldo_awal)}
                          />
                          <p className="text-xs text-muted-foreground">
                            Mengubah saldo awal ikut mengubah saldo rekening saat ini.
                          </p>
                        </div>

                        <div className="space-y-1.5">
                          <label htmlFor={`owner-${a.id}`} className="text-sm font-medium">Pemilik</label>
                          <select
                            id={`owner-${a.id}`}
                            name="owner_id"
                            defaultValue={a.owner_id ?? ''}
                            className={fieldClass}
                          >
                            <option value="">Bersama</option>
                            {profiles?.map((p) => (
                              <option key={p.id} value={p.id}>{p.nama}</option>
                            ))}
                          </select>
                        </div>

                        <button className="h-12 w-full rounded-xl bg-pine font-semibold text-white">
                          Simpan perubahan
                        </button>
                      </form>

                      <ConfirmDeleteButton
                        action={hapusRekening}
                        id={a.id}
                        label="Hapus rekening"
                        pesan={`Hapus rekening "${a.nama}"? Rekening yang sudah punya transaksi tidak bisa dihapus.`}
                      />
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}
