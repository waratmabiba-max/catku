'use client'

import { useActionState, useState } from 'react'
import { simpanAnggaran } from '@/app/anggaran/actions'

type Props = {
  bulan: string
  categories: { id: string; nama: string }[]
  awal: Record<string, number> // anggaran bulan ini
  lalu: Record<string, number> // anggaran bulan lalu
}

const formatAngka = (digits: string) =>
  digits ? new Intl.NumberFormat('id-ID').format(Number(digits)) : ''

const dariAngka = (n: number | undefined) =>
  n ? formatAngka(String(Math.round(n))) : ''

export function BudgetForm({ bulan, categories, awal, lalu }: Props) {
  const [state, formAction, pending] = useActionState(simpanAnggaran, undefined)
  const [nilai, setNilai] = useState<Record<string, string>>(() =>
    Object.fromEntries(categories.map((c) => [c.id, dariAngka(awal[c.id])]))
  )

  const adaBulanLalu = Object.keys(lalu).length > 0

  function isiDariBulanLalu() {
    setNilai((prev) => {
      const next = { ...prev }
      for (const c of categories) {
        if (!next[c.id] && lalu[c.id]) next[c.id] = dariAngka(lalu[c.id])
      }
      return next
    })
  }

  return (
    <form action={formAction} className="space-y-4 px-4 pb-32">
      <input type="hidden" name="bulan" value={bulan} />

      <p className="text-sm text-muted-foreground">
        Isi batas pengeluaran tiap kategori. Kosongkan kategori yang tidak perlu dianggarkan.
      </p>

      {adaBulanLalu && (
        <button
          type="button"
          onClick={isiDariBulanLalu}
          className="h-10 rounded-full border border-input bg-card px-4 text-sm font-medium"
        >
          Isi yang kosong dari bulan lalu
        </button>
      )}

      <ul className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-border">
        {categories.map((c) => (
          <li key={c.id} className="flex items-center justify-between gap-3 px-4 py-3">
            <label htmlFor={`batas_${c.id}`} className="font-medium">
              {c.nama}
            </label>
            <div className="flex w-44 items-center gap-2 rounded-xl border border-input px-3 focus-within:ring-2 focus-within:ring-ring">
              <span className="text-sm text-muted-foreground">Rp</span>
              <input
                id={`batas_${c.id}`}
                name={`batas_${c.id}`}
                inputMode="numeric"
                autoComplete="off"
                placeholder="0"
                value={nilai[c.id] ?? ''}
                onChange={(e) =>
                  setNilai((prev) => ({
                    ...prev,
                    [c.id]: formatAngka(e.target.value.replace(/\D/g, '')),
                  }))
                }
                className="h-11 w-full bg-transparent text-right text-base font-semibold tabular-nums outline-none placeholder:text-muted-foreground/40"
              />
            </div>
          </li>
        ))}
      </ul>

      {state?.error && (
        <p role="alert" className="rounded-xl bg-expense/10 px-3 py-2 text-sm text-expense">
          {state.error}
        </p>
      )}

      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] backdrop-blur">
        <div className="mx-auto max-w-lg">
          <button
            type="submit"
            disabled={pending}
            className="h-12 w-full rounded-xl bg-pine text-base font-semibold text-white disabled:opacity-60"
          >
            {pending ? 'Menyimpan...' : 'Simpan anggaran'}
          </button>
        </div>
      </div>
    </form>
  )
}
