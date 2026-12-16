'use client'

import { useActionState } from 'react'
import { Wallet } from 'lucide-react'
import { login } from './actions'

const fieldClass =
  'h-12 w-full rounded-xl border border-input bg-card px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring'

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, undefined)

  return (
    <main className="flex min-h-dvh flex-col justify-center px-6 pb-0">
      <div className="mb-8">
        <span className="grid size-14 place-items-center rounded-2xl bg-pine text-white">
          <Wallet className="size-7" />
        </span>
        <h1 className="mt-5 text-3xl font-bold tracking-tight">Catatan Keuangan</h1>
        <p className="mt-1 text-muted-foreground">
          Masuk untuk melihat catatan keuangan rumah.
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="email" className="text-sm font-medium">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            autoCapitalize="none"
            required
            className={fieldClass}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="password" className="text-sm font-medium">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            className={fieldClass}
          />
        </div>

        {state?.error && (
          <p role="alert" className="rounded-xl bg-expense/10 px-3 py-2 text-sm text-expense">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="h-12 w-full rounded-xl bg-pine text-base font-semibold text-white disabled:opacity-60"
        >
          {pending ? 'Masuk...' : 'Masuk'}
        </button>
      </form>
    </main>
  )
}
