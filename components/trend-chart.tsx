import Link from 'next/link'
import { rupiah } from '@/lib/format'

export type TitikTren = { bulan: string; pemasukan: number; pengeluaran: number }

const singkatBulan = (b: string) => {
  const [y, m] = b.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('id-ID', {
    month: 'short',
    timeZone: 'UTC',
  })
}

const namaBulan = (b: string) => {
  const [y, m] = b.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

// 5.600.000 menjadi "5,6jt", 350.000 menjadi "350rb"
function singkat(n: number) {
  const koma = (x: number) => x.toFixed(1).replace('.', ',').replace(/,0$/, '')
  if (n >= 1_000_000_000) return `${koma(n / 1_000_000_000)}M`
  if (n >= 10_000_000) return `${Math.round(n / 1_000_000)}jt`
  if (n >= 1_000_000) return `${koma(n / 1_000_000)}jt`
  if (n >= 1_000) return `${Math.round(n / 1_000)}rb`
  return String(Math.round(n))
}

function Batang({
  nilai,
  maks,
  warna,
  redup,
}: {
  nilai: number
  maks: number
  warna: string
  redup: boolean
}) {
  const tinggi = maks > 0 && nilai > 0 ? Math.max(4, (nilai / maks) * 82) : 0

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-0.5">
      <span className="whitespace-nowrap text-[9px] leading-none text-muted-foreground tabular-nums">
        {nilai > 0 ? singkat(nilai) : ''}
      </span>
      <div
        className={`w-full max-w-5 rounded-t-md ${warna} ${redup ? 'opacity-50' : ''}`}
        style={{ height: `${tinggi}%` }}
      />
    </div>
  )
}

export function TrendChart({ data, aktif }: { data: TitikTren[]; aktif: string }) {
  const maks = Math.max(0, ...data.flatMap((d) => [d.pemasukan, d.pengeluaran]))
  const adaData = maks > 0

  const bulanBerdata = data.filter((d) => d.pemasukan + d.pengeluaran > 0)
  const rata =
    bulanBerdata.length > 0
      ? bulanBerdata.reduce((s, d) => s + d.pengeluaran, 0) / bulanBerdata.length
      : 0

  return (
    <div className="space-y-4 rounded-2xl bg-card p-4 ring-1 ring-border">
      {!adaData ? (
        <p className="text-sm text-muted-foreground">
          Belum ada data untuk enam bulan terakhir.
        </p>
      ) : (
        <>
          <div className="flex gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-income" />
              Pemasukan
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-expense" />
              Pengeluaran
            </span>
          </div>

          <div
            role="img"
            aria-label="Grafik pemasukan dan pengeluaran enam bulan terakhir"
            className="flex items-end justify-between gap-1"
          >
            {data.map((d) => {
              const dipilih = d.bulan === aktif
              return (
                <Link
                  key={d.bulan}
                  href={`/?bulan=${d.bulan}`}
                  prefetch={false}
                  className="flex min-w-0 flex-1 flex-col items-center gap-2"
                >
                  <div className="flex h-36 w-full items-end justify-center gap-0.5">
                    <Batang
                      nilai={d.pemasukan}
                      maks={maks}
                      warna="bg-income"
                      redup={!dipilih}
                    />
                    <Batang
                      nilai={d.pengeluaran}
                      maks={maks}
                      warna="bg-expense"
                      redup={!dipilih}
                    />
                  </div>
                  <span
                    className={`text-xs ${
                      dipilih ? 'font-bold text-foreground' : 'text-muted-foreground'
                    }`}
                  >
                    {singkatBulan(d.bulan)}
                  </span>
                  <span
                    className={`h-1 w-5 rounded-full ${dipilih ? 'bg-pine' : 'bg-transparent'}`}
                  />
                </Link>
              )
            })}
          </div>

          <p className="border-t pt-3 text-sm">
            <span className="text-muted-foreground">Rata-rata pengeluaran </span>
            <span className="font-semibold tabular-nums">{rupiah(rata)}</span>
            <span className="text-muted-foreground"> per bulan</span>
          </p>

          <ul className="sr-only">
            {data.map((d) => (
              <li key={d.bulan}>
                {namaBulan(d.bulan)}: pemasukan {rupiah(d.pemasukan)}, pengeluaran{' '}
                {rupiah(d.pengeluaran)}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
