import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export function PageHeader({ title, backHref }: { title: string; backHref?: string }) {
  return (
    <header className="flex items-center gap-2 px-4 pb-4 pt-6">
      {backHref && (
        <Link
          href={backHref}
          aria-label="Kembali"
          className="-ml-2 grid size-10 place-items-center rounded-full"
        >
          <ChevronLeft className="size-6" />
        </Link>
      )}
      <h1 className="text-xl font-bold">{title}</h1>
    </header>
  )
}
