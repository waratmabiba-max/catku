const WIB = 'Asia/Jakarta'

export const rupiah = (n: number | null | undefined) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(n ?? 0)

const isoWib = (d: Date) => d.toLocaleDateString('sv-SE', { timeZone: WIB })

const dariIso = (tanggal: string) => new Date(`${tanggal}T00:00:00Z`)

// Contoh: "15 Des 2026"
export function tanggalPendek(tanggal: string) {
  return dariIso(tanggal).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

// Contoh: "Hari ini, 15 Desember 2026" atau "Senin, 8 Desember 2026"
export function labelHari(tanggal: string) {
  const lengkap = dariIso(tanggal).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })

  if (tanggal === isoWib(new Date())) return `Hari ini, ${lengkap}`
  if (tanggal === isoWib(new Date(Date.now() - 86_400_000))) return `Kemarin, ${lengkap}`

  const hari = dariIso(tanggal).toLocaleDateString('id-ID', {
    weekday: 'long',
    timeZone: 'UTC',
  })
  return `${hari}, ${lengkap}`
}

export function sapaan() {
  const jam =
    Number(
      new Date().toLocaleString('en-GB', {
        timeZone: WIB,
        hour: '2-digit',
        hour12: false,
      })
    ) % 24
  if (jam < 11) return 'Selamat pagi'
  if (jam < 15) return 'Selamat siang'
  if (jam < 18) return 'Selamat sore'
  return 'Selamat malam'
}
