'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react'

interface FilterOption {
  name: string
  slug: string
}

interface InventoryFiltersProps {
  brands: FilterOption[]
  categories: FilterOption[]
  initialParams: Record<string, string | undefined>
}

export function InventoryFilters({
  brands,
  categories,
  initialParams,
}: InventoryFiltersProps) {
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)

  const [q, setQ] = useState(initialParams.q || '')
  const [marca, setMarca] = useState(initialParams.marca || '')
  const [categoria, setCategoria] = useState(initialParams.categoria || '')
  const [transmision, setTransmision] = useState(initialParams.transmision || '')
  const [combustible, setCombustible] = useState(initialParams.combustible || '')
  const [anioMin, setAnioMin] = useState(initialParams.anioMin || '')
  const [anioMax, setAnioMax] = useState(initialParams.anioMax || '')
  const [precioMin, setPrecioMin] = useState(initialParams.precioMin || '')
  const [precioMax, setPrecioMax] = useState(initialParams.precioMax || '')
  const [monedaFiltro, setMonedaFiltro] = useState(initialParams.monedaFiltro || 'USD')
  const [blindado, setBlindado] = useState(initialParams.blindado === 'true')

  const applyFilters = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    const sp = new URLSearchParams()
    if (q.trim()) sp.set('q', q.trim())
    if (marca) sp.set('marca', marca)
    if (categoria) sp.set('categoria', categoria)
    if (transmision) sp.set('transmision', transmision)
    if (combustible) sp.set('combustible', combustible)
    if (anioMin) sp.set('anioMin', anioMin)
    if (anioMax) sp.set('anioMax', anioMax)
    if (precioMin) sp.set('precioMin', precioMin)
    if (precioMax) sp.set('precioMax', precioMax)
    if (precioMin || precioMax) sp.set('monedaFiltro', monedaFiltro)
    if (blindado) sp.set('blindado', 'true')
    if (initialParams.orden) sp.set('orden', initialParams.orden)
    setMobileOpen(false)
    router.push(`/vehiculos${sp.toString() ? `?${sp.toString()}` : ''}`)
  }

  const resetFilters = () => {
    setQ('')
    setMarca('')
    setCategoria('')
    setTransmision('')
    setCombustible('')
    setAnioMin('')
    setAnioMax('')
    setPrecioMin('')
    setPrecioMax('')
    setBlindado(false)
    setMobileOpen(false)
    router.push('/vehiculos')
  }

  const formContent = (
    <form onSubmit={applyFilters} className="space-y-4">
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
          Palabra clave
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Modelo, motor, código..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm focus:outline-none focus:ring-2 focus:ring-autospot"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
          Marca
        </label>
        <select
          value={marca}
          onChange={(e) => setMarca(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
        >
          <option value="">Todas las marcas</option>
          {brands.map((b) => (
            <option key={b.slug} value={b.slug}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
          Categoría
        </label>
        <select
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
        >
          <option value="">Todas las categorías</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
            Transmisión
          </label>
          <select
            value={transmision}
            onChange={(e) => setTransmision(e.target.value)}
            className="w-full px-2.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
          >
            <option value="">Todas</option>
            <option value="automatica">Automática</option>
            <option value="tiptronic">Tiptronic</option>
            <option value="doble_embrague">PDK / DSG</option>
            <option value="mecanica">Mecánica</option>
            <option value="cvt">CVT</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
            Combustible
          </label>
          <select
            value={combustible}
            onChange={(e) => setCombustible(e.target.value)}
            className="w-full px-2.5 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
          >
            <option value="">Todos</option>
            <option value="gasolina">Gasolina</option>
            <option value="diesel">Diésel</option>
            <option value="hibrido">Híbrido</option>
            <option value="electrico">Eléctrico</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
          Rango de Año
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Desde"
            value={anioMin}
            onChange={(e) => setAnioMin(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
          />
          <input
            type="number"
            placeholder="Hasta"
            value={anioMax}
            onChange={(e) => setAnioMax(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Rango de Precio
          </label>
          <select
            value={monedaFiltro}
            onChange={(e) => setMonedaFiltro(e.target.value)}
            aria-label="Moneda del filtro de precio"
            className="text-xs font-bold bg-zinc-100 border border-zinc-200 rounded-md px-2 py-0.5"
          >
            <option value="USD">USD $</option>
            <option value="GTQ">GTQ Q</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            placeholder="Mínimo"
            value={precioMin}
            onChange={(e) => setPrecioMin(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
          />
          <input
            type="number"
            placeholder="Máximo"
            value={precioMax}
            onChange={(e) => setPrecioMax(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-zinc-200 bg-zinc-50 text-sm"
          />
        </div>
      </div>

      <label className="flex items-center gap-2.5 text-sm font-medium text-obsidian cursor-pointer pt-1">
        <input
          type="checkbox"
          checked={blindado}
          onChange={(e) => setBlindado(e.target.checked)}
          className="w-4 h-4 rounded accent-obsidian"
        />
        Solo vehículos blindados
      </label>

      <div className="pt-2 flex gap-2">
        <button
          type="submit"
          className="flex-1 bg-obsidian hover:bg-autospot text-white hover:text-obsidian font-bold text-sm py-2.5 rounded-xl transition-colors"
        >
          Aplicar filtros
        </button>
        <button
          type="button"
          onClick={resetFilters}
          title="Limpiar filtros"
          className="px-3 py-2.5 rounded-xl border border-zinc-200 hover:bg-zinc-100 text-zinc-600"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </form>
  )

  return (
    <>
      <div className="lg:hidden mb-4">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="w-full inline-flex items-center justify-center gap-2 bg-white border border-zinc-200 py-3 rounded-xl font-semibold text-sm shadow-sm"
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filtrar inventario
        </button>
      </div>

      <aside className="hidden lg:block bg-white p-5 rounded-2xl border border-zinc-200/80 shadow-sm h-fit sticky top-24">
        <h2 className="font-display font-bold text-base text-obsidian mb-4 flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-autospot" />
          Filtros de búsqueda
        </h2>
        {formContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex justify-end lg:hidden">
          <div className="w-full max-w-sm bg-white h-full overflow-y-auto p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-lg">Filtros</h2>
              <button type="button" onClick={() => setMobileOpen(false)} className="p-2">
                <X className="w-5 h-5" />
              </button>
            </div>
            {formContent}
          </div>
        </div>
      )}
    </>
  )
}
