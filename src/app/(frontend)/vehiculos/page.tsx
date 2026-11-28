import { Suspense } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import {
  getInventoryFilterOptions,
  getSiteSettings,
  queryVehicles,
} from '@/lib/payload'
import type { CurrencyCode } from '@/lib/currency'
import { InventoryFilters } from '@/components/vehicles/InventoryFilters'
import { SortSelect } from '@/components/vehicles/SortSelect'
import { VehicleCard, type VehicleCardData } from '@/components/vehicles/VehicleCard'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Inventario de Vehículos',
  description:
    'Explora vehículos certificados en Ciudad de Guatemala. Filtra por marca, categoría, año, transmisión, combustible y presupuesto en USD o GTQ.',
}

export default async function InventarioPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const str = (k: string): string | undefined => {
    const v = sp[k]
    return typeof v === 'string' && v.trim() !== '' ? v.trim() : undefined
  }
  const num = (k: string): number | undefined => {
    const v = str(k)
    if (!v) return undefined
    const n = Number(v)
    return Number.isFinite(n) ? n : undefined
  }

  const [settings, { brands, categories }] = await Promise.all([
    getSiteSettings(),
    getInventoryFilterOptions(),
  ])

  const monedaFiltro = str('monedaFiltro') === 'GTQ' ? 'GTQ' : ('USD' as CurrencyCode)
  const orden = str('orden') || 'recientes'
  const page = num('page') || 1

  const result = await queryVehicles(
    {
      q: str('q'),
      marca: str('marca'),
      categoria: str('categoria'),
      transmision: str('transmision'),
      combustible: str('combustible'),
      anioMin: num('anioMin'),
      anioMax: num('anioMax'),
      precioMin: num('precioMin'),
      precioMax: num('precioMax'),
      monedaFiltro,
      blindado: str('blindado'),
      orden,
      page,
      limit: 12,
    },
    settings.usdToGtqRate,
  )

  const initialParams: Record<string, string | undefined> = {
    q: str('q'),
    marca: str('marca'),
    categoria: str('categoria'),
    transmision: str('transmision'),
    combustible: str('combustible'),
    anioMin: str('anioMin'),
    anioMax: str('anioMax'),
    precioMin: str('precioMin'),
    precioMax: str('precioMax'),
    monedaFiltro,
    blindado: str('blindado'),
    orden,
  }

  const activeChips = Object.entries(initialParams).filter(
    ([k, v]) => Boolean(v) && k !== 'orden' && k !== 'monedaFiltro',
  )

  const buildPageHref = (targetPage: number) => {
    const params = new URLSearchParams()
    Object.entries(initialParams).forEach(([k, v]) => {
      if (v) params.set(k, v)
    })
    params.set('page', String(targetPage))
    return `/vehiculos?${params.toString()}`
  }

  const removeChipHref = (keyToRemove: string) => {
    const params = new URLSearchParams()
    Object.entries(initialParams).forEach(([k, v]) => {
      if (v && k !== keyToRemove) params.set(k, v)
    })
    return `/vehiculos${params.toString() ? `?${params.toString()}` : ''}`
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
          Auto Spot GT • Zona 13
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-obsidian mt-1">
          Inventario de Vehículos
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-3">
          <InventoryFilters
            brands={brands.map((b) => ({ name: b.name, slug: b.slug }))}
            categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
            initialParams={initialParams}
          />
        </div>

        <div className="lg:col-span-9 space-y-6">
          <div className="bg-white rounded-2xl border border-zinc-200/80 p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm text-zinc-600">
              Mostrando <strong className="text-obsidian">{result.totalDocs}</strong>{' '}
              {result.totalDocs === 1 ? 'vehículo' : 'vehículos'}
            </div>
            <Suspense fallback={<div className="h-9 w-44 rounded-xl bg-zinc-100 animate-pulse" />}>
              <SortSelect current={orden} />
            </Suspense>
          </div>

          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {activeChips.map(([k, v]) => (
                <Link
                  key={k}
                  href={removeChipHref(k)}
                  className="inline-flex items-center gap-1.5 bg-obsidian text-white text-xs font-semibold px-3 py-1.5 rounded-full hover:bg-zinc-800"
                >
                  <span>
                    {k}: {v}
                  </span>
                  <X className="w-3.5 h-3.5 text-autospot" />
                </Link>
              ))}
              <Link
                href="/vehiculos"
                className="text-xs font-semibold text-zinc-600 hover:text-obsidian underline ml-1"
              >
                Limpiar todo
              </Link>
            </div>
          )}

          {result.docs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-zinc-200 p-12 text-center space-y-3">
              <h2 className="font-display font-bold text-xl text-obsidian">
                No encontramos vehículos con esos filtros
              </h2>
              <p className="text-sm text-zinc-600">
                Intenta ampliar tu rango de precio o limpiar los filtros activos.
              </p>
              <Link
                href="/vehiculos"
                className="inline-block bg-autospot text-obsidian font-bold text-sm px-5 py-2.5 rounded-xl"
              >
                Ver todo el inventario
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {result.docs.map((vehicle, idx) => (
                <VehicleCard
                  key={vehicle.id}
                  vehicle={vehicle as unknown as VehicleCardData}
                  priority={idx < 3}
                />
              ))}
            </div>
          )}

          {result.totalPages > 1 && (
            <nav
              className="flex items-center justify-center gap-2 pt-4"
              aria-label="Paginación de inventario"
            >
              {result.page > 1 && (
                <Link
                  href={buildPageHref(result.page - 1)}
                  className="p-2 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Link>
              )}
              {Array.from({ length: result.totalPages }, (_, i) => i + 1)
                .filter(
                  (p) =>
                    p === 1 ||
                    p === result.totalPages ||
                    Math.abs(p - result.page) <= 1,
                )
                .map((p) => (
                  <Link
                    key={p}
                    href={buildPageHref(p)}
                    className={`px-3.5 py-2 rounded-xl text-sm font-semibold ${
                      p === result.page
                        ? 'bg-obsidian text-white'
                        : 'bg-white border border-zinc-200 text-obsidian hover:bg-zinc-50'
                    }`}
                  >
                    {p}
                  </Link>
                ))}
              {result.page < result.totalPages && (
                <Link
                  href={buildPageHref(result.page + 1)}
                  className="p-2 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50"
                >
                  <ChevronRight className="w-4 h-4" />
                </Link>
              )}
            </nav>
          )}
        </div>
      </div>
    </div>
  )
}
