'use client'

import { Trash2 } from 'lucide-react'

type Props = {
  action: (formData: FormData) => void | Promise<void>
  id: string
  pesan: string
  label: string
}

export function ConfirmDeleteButton({ action, id, pesan, label }: Props) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(pesan)) e.preventDefault()
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-expense"
      >
        <Trash2 className="size-4" />
        {label}
      </button>
    </form>
  )
}
