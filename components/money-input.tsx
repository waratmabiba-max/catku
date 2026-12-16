'use client'

import { useState } from 'react'
import { fieldClass } from '@/lib/ui'

const format = (digits: string) =>
  digits ? new Intl.NumberFormat('id-ID').format(Number(digits)) : ''

export function MoneyInput({
  id,
  name,
  defaultValue,
}: {
  id?: string
  name: string
  defaultValue?: number
}) {
  const [nilai, setNilai] = useState(
    defaultValue ? format(String(Math.round(defaultValue))) : ''
  )

  return (
    <input
      id={id}
      name={name}
      inputMode="numeric"
      autoComplete="off"
      placeholder="0"
      value={nilai}
      onChange={(e) => setNilai(format(e.target.value.replace(/\D/g, '')))}
      className={fieldClass}
    />
  )
}
