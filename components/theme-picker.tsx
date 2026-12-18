'use client'

import { useEffect, useState } from 'react'
import { Monitor, Moon, Sun } from 'lucide-react'

type Tema = 'terang' | 'gelap' | 'sistem'

const KUNCI = 'tema'

const PILIHAN: { value: Tema; label: string; icon: typeof Sun }[] = [
  { value: 'terang', label: 'Terang', icon: Sun },
  { value: 'gelap', label: 'Gelap', icon: Moon },
  { value: 'sistem', label: 'Otomatis', icon: Monitor },
]

function terapkan(tema: Tema) {
  const gelap =
    tema === 'gelap' ||
    (tema === 'sistem' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  document.documentElement.classList.toggle('dark', gelap)
}

export function ThemePicker() {
  const [tema, setTema] = useState<Tema>('sistem')

  // Baca pilihan yang tersimpan di perangkat ini
  useEffect(() => {
    let tersimpan: string | null = null
    try {
      tersimpan = localStorage.getItem(KUNCI)
    } catch {}
    setTema(tersimpan === 'terang' || tersimpan === 'gelap' ? tersimpan : 'sistem')
  }, [])

  // Saat memilih "Otomatis", ikuti perubahan mode perangkat
  useEffect(() => {
    if (tema !== 'sistem') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const ubah = () => terapkan('sistem')
    mq.addEventListener('change', ubah)
    return () => mq.removeEventListener('change', ubah)
  }, [tema])

  function pilih(t: Tema) {
    setTema(t)
    try {
      if (t === 'sistem') localStorage.removeItem(KUNCI)
      else localStorage.setItem(KUNCI, t)
    } catch {}
    terapkan(t)
  }

  return (
    <div className="space-y-3 rounded-2xl bg-card p-4 ring-1 ring-border">
      <div className="grid grid-cols-3 rounded-full bg-muted p-1">
        {PILIHAN.map((p) => {
          const Icon = p.icon
          const aktif = tema === p.value
          return (
            <button
              key={p.value}
              type="button"
              aria-pressed={aktif}
              onClick={() => pilih(p.value)}
              className={`flex h-10 items-center justify-center gap-1.5 rounded-full text-sm font-semibold transition-colors ${
                aktif ? 'bg-pine text-white' : 'text-muted-foreground'
              }`}
            >
              <Icon className="size-4" />
              {p.label}
            </button>
          )
        })}
      </div>
      <p className="text-xs text-muted-foreground">
        Otomatis mengikuti pengaturan mode gelap di perangkat. Pilihan ini hanya berlaku di
        perangkat yang sedang dipakai.
      </p>
    </div>
  )
}
