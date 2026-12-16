import Link from 'next/link'
import { ArrowDownLeft, ArrowLeftRight, ArrowUpRight, Pencil } from 'lucide-react'
import type { Database } from '@/types/database'
import { rupiah, tanggalPendek } from '@/lib/format'
import { DeleteTransactionButton } from '@/components/delete-transaction-button'

type Trx = Database['public']['Tables']['transactions']['Row']

const GAYA = {
  income: { icon: ArrowDownLeft, chip: 'bg-income/10 text-income', amt: 'text-income', tanda: '+' },
  expense: { icon: ArrowUpRight, chip: 'bg-expense/10 text-expense', amt: 'text-expense', tanda: '-' },
  transfer: { icon: ArrowLeftRight, chip: 'bg-pine/10 text-pine', amt: 'text-foreground', tanda: '' },
} as const

type Props = {
  t: Trx
  rekening: Map<string, string>
  kategori: Map<string, string>
  orang: Map<string, string>
  actions?: boolean
  tampilTanggal?: boolean
}

export function TransactionRow({ t, rekening, kategori, orang, actions, tampilTanggal }: Props) {
  const gaya = GAYA[t.tipe]
  const Icon = gaya.icon

  const judul =
    t.tipe === 'transfer'
      ? `Transfer ke ${rekening.get(t.transfer_ke_id ?? '') ?? '-'}`
      : (t.category_id && kategori.get(t.category_id)) || 'Tanpa kategori'

  return (
    <li className="flex gap-3 px-4 py-3">
      <span
        className={`mt-0.5 grid size-10 shrink-0 place-items-center rounded-full ${gaya.chip}`}
      >
        <Icon className="size-5" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <p className="truncate font-semibold">{judul}</p>
          <p className={`shrink-0 font-bold tabular-nums ${gaya.amt}`}>
            {gaya.tanda}
            {rupiah(Number(t.jumlah))}
          </p>
        </div>

        {t.catatan && <p className="truncate text-sm">{t.catatan}</p>}

        <div className="flex flex-wrap gap-x-3 text-xs text-muted-foreground">
          {tampilTanggal && (
            <span className="font-medium text-foreground/70">
              {tanggalPendek(t.tanggal)}
            </span>
          )}
          <span>{rekening.get(t.account_id)}</span>
          <span>oleh {orang.get(t.dicatat_oleh)}</span>
        </div>

        {actions && (
          <div className="mt-1 flex gap-4">
            <Link
              href={`/transaksi/${t.id}/edit`}
              className="inline-flex min-h-8 items-center gap-1 text-xs font-medium text-pine"
            >
              <Pencil className="size-3.5" />
              Edit
            </Link>
            <DeleteTransactionButton id={t.id} />
          </div>
        )}
      </div>
    </li>
  )
}
