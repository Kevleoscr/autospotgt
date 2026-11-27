'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Search } from 'lucide-react'

export function QuickSearchBar({
  brands,
  categories,
}: {
  brands: Array<{ name: string; slug: string }>
  categories: Array<{ name: string; slug: string }>
}) {
  const router = useRouter()
  const [q, setQ] = useState('')
  const [marca, setMarca] = useState('')
  const [categoria, setCategoria] = useState('')
  const [precioMax, setPrecioMax] = useState('')

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (q.trim()) params.set('q', q.trim())
    if (marca) params.set('marca', marca)
    if (categoria) params.set('categoria', categoria)
    if (precioMax) params.set('precioMax', precioMax)
    router.push(`/vehiculos${params.toString() ? `?${params.toString()}` : ''}`)
  }

  return (
    <form
      onSubmit={onSubmit}
      className="bg-white/95 backdrop-blur-md text-obsidian p-3 sm:p-4 rounded-2xl shadow-2xl border border-white/20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
    >
      <div className="lg:col-span-2 relative">
        <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar modelo, año, motor..."
          className="w-full pl-10 pr-3 py-3 rounded-xl bg-zinc-100 border border-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-autospot"
        />
      </div>

      <select
        value={marca}
        onChange={(e) => setMarca(e.target.value)}
        aria-label="Filtrar por marca"
        className="w-full px-3 py-3 rounded-xl bg-zinc-100 border border-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-autospot"
      >
        <option value="">Todas las marcas</option>
        {brands.map((b) => (
          <option key={b.slug} value={b.slug}>
            {b.name}
          </option>
        ))}
      </select>

      <select
        value={categoria}
        onChange={(e) => setCategoria(e.target.value)}
        aria-label="Filtrar por tipo de vehículo"
        className="w-full px-3 py-3 rounded-xl bg-zinc-100 border border-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-autospot"
      >
        <option value="">Tipo de vehículo</option>
        {categories.map((c) => (
          <option key={c.slug} value={c.slug}>
            {c.name}
          </option>
        ))}
      </select>

      <div className="flex gap-2">
        <select
          value={precioMax}
          onChange={(e) => setPrecioMax(e.target.value)}
          aria-label="Precio máximo en USD"
          className="w-full px-3 py-3 rounded-xl bg-zinc-100 border border-zinc-200 text-sm focus:outline-none focus:ring-2 focus:ring-autospot"
        >
          <option value="">Precio máx.</option>
          <option value="25000">Hasta $25,000</option>
          <option value="50000">Hasta $50,000</option>
          <option value="85000">Hasta $85,000</option>
          <option value="120000">Hasta $120,000</option>
        </select>

        <button
          type="submit"
          className="bg-autospot hover:bg-autospot-hover text-obsidian font-bold text-sm px-5 py-3 rounded-xl transition-colors shrink-0"
        >
          Buscar
        </button>
      </div>
    </form>
  )
}
