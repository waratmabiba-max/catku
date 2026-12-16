'use client'

import { Trash2 } from 'lucide-react'
import { hapusTransaksi } from '@/app/transaksi/actions'

export function DeleteTransactionButton({ id }: { id: string }) {
  return (
    <form
      action={hapusTransaksi}
      onSubmit={(e) => {
        if (!confirm('Hapus transaksi ini?')) e.preventDefault()
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="inline-flex min-h-8 items-center gap-1 text-xs font-medium text-expense"
      >
        <Trash2 className="size-3.5" />
        Hapus
      </button>
    </form>
  )
}
