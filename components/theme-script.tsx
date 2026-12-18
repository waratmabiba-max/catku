'use client'

import { useRef } from 'react'
import { useServerInsertedHTML } from 'next/navigation'

// Dijalankan di awal halaman agar tidak ada kilatan tema yang salah
const skripTema = `(function(){try{var t=localStorage.getItem('tema');var g=t==='gelap'||(t!=='terang'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(g)document.documentElement.classList.add('dark')}catch(e){}})()`

// Skrip hanya disisipkan ke HTML dari server, tidak dirender ulang oleh React di browser
export function ThemeScript() {
  const sudah = useRef(false)

  useServerInsertedHTML(() => {
    if (sudah.current) return null
    sudah.current = true
    return <script dangerouslySetInnerHTML={{ __html: skripTema }} />
  })

  return null
}
