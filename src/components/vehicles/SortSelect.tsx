'use client'

import { useRouter, useSearchParams } from 'next/navigation'

export function SortSelect({ current }: { current: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const onChange = (val: string) => {
    const sp = new URLSearchParams(searchParams.toString())
    sp.set('orden', val)
    sp.delete('page')
    router.push(`/vehiculos?${sp.toString()}`)
  }

  return (
    <select
      value={current}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Ordenar vehículos"
      className="px-3.5 py-2 rounded-xl border border-zinc-200 bg-white text-sm font-medium text-obsidian focus:outline-none focus:ring-2 focus:ring-autospot"
    >
      <option value="recientes">Más recientes</option>
      <option value="precio_asc">Precio: menor a mayor</option>
      <option value="precio_desc">Precio: mayor a menor</option>
      <option value="anio_desc">Año: más nuevo</option>
      <option value="km_asc">Menor kilometraje</option>
    </select>
  )
}
