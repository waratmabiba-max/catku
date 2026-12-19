import { MoneyInput } from '@/components/money-input'
import { fieldClass } from '@/lib/ui'

type Props = {
  action: (formData: FormData) => void | Promise<void>
  tombol: string
  initial?: { id: string; nama: string; target: number; tenggat: string | null }
}

export function GoalForm({ action, tombol, initial }: Props) {
  return (
    <form action={action} className="space-y-4">
      {initial && <input type="hidden" name="id" value={initial.id} />}

      <div className="space-y-1.5">
        <label htmlFor="g-nama" className="text-sm font-medium">Nama tujuan</label>
        <input
          id="g-nama"
          name="nama"
          required
          defaultValue={initial?.nama ?? ''}
          placeholder="Misalnya: Dana darurat"
          className={fieldClass}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="g-target" className="text-sm font-medium">Target (Rp)</label>
        <MoneyInput id="g-target" name="target" defaultValue={initial?.target} />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="g-tenggat" className="text-sm font-medium">Tenggat (opsional)</label>
        <input
          id="g-tenggat"
          name="tenggat"
          type="date"
          defaultValue={initial?.tenggat ?? ''}
          className={fieldClass}
        />
        <p className="text-xs text-muted-foreground">
          Kosongkan kalau tidak ada tenggat. Kalau diisi, aplikasi menghitung berapa yang perlu
          ditabung tiap bulan.
        </p>
      </div>

      <button className="h-12 w-full rounded-xl bg-pine font-semibold text-white">
        {tombol}
      </button>
    </form>
  )
}
