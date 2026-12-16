// Format bulan: "YYYY-MM"
const BULAN_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/

export function bulanSekarang() {
  return new Date()
    .toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' })
    .slice(0, 7)
}

export function validBulan(b?: string) {
  return b && BULAN_REGEX.test(b) ? b : bulanSekarang()
}

export function geser(bulan: string, delta: number) {
  const [y, m] = bulan.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1 + delta, 1)).toISOString().slice(0, 7)
}

export function labelBulan(bulan: string) {
  const [y, m] = bulan.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
