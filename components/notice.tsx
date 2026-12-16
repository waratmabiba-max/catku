export function Notice({ error, ok }: { error?: string; ok?: string }) {
  if (error) {
    return (
      <p role="alert" className="rounded-xl bg-expense/10 px-3 py-2 text-sm text-expense">
        {error}
      </p>
    )
  }
  if (ok) {
    return (
      <p role="status" className="rounded-xl bg-income/10 px-3 py-2 text-sm text-income">
        {ok}
      </p>
    )
  }
  return null
}
