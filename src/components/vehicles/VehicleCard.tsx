'use client'

import Link from 'next/link'
import { Calendar, Fuel, Gauge, Settings2, ShieldCheck } from 'lucide-react'
import { useCurrency } from '@/components/providers/CurrencyContext'
import { getVehicleDisplayPrices, type CurrencyCode } from '@/lib/currency'
import { FUEL_LABELS, STATUS_LABELS, TRANSMISSION_LABELS } from '@/lib/labels'

export interface VehicleCardData {
  id: number | string
  title: string
  slug: string
  status: string
  spotCertified?: boolean | null
  isArmored?: boolean | null
  priceAmount: number
  currency: CurrencyCode
  year: number
  mileageKm: number
  transmission: string
  fuelType: string
  brand?: { name?: string; slug?: string } | number | null
  category?: { name?: string; slug?: string } | number | null
  primaryImage?: { url?: string | null; sizes?: { card?: { url?: string | null } } } | number | null
}

export function VehicleCard({
  vehicle,
  priority = false,
}: {
  vehicle: VehicleCardData
  priority?: boolean
}) {
  const { currencyMode, usdToGtqRate } = useCurrency()
  const prices = getVehicleDisplayPrices(
    Number(vehicle.priceAmount),
    vehicle.currency || 'USD',
    currencyMode,
    usdToGtqRate,
  )

  const imgUrl =
    typeof vehicle.primaryImage === 'object' && vehicle.primaryImage !== null
      ? vehicle.primaryImage.sizes?.card?.url || vehicle.primaryImage.url
      : null

  const brandName =
    typeof vehicle.brand === 'object' && vehicle.brand !== null ? vehicle.brand.name : ''
  const catName =
    typeof vehicle.category === 'object' && vehicle.category !== null ? vehicle.category.name : ''

  const statusMeta = STATUS_LABELS[vehicle.status] || STATUS_LABELS.disponible

  return (
    <article className="group bg-white rounded-2xl border border-zinc-200/80 overflow-hidden shadow-sm hover:shadow-xl hover:border-zinc-300 transition-all duration-300 flex flex-col">
      <Link href={`/vehiculos/${vehicle.slug}`} className="relative aspect-[4/3] bg-zinc-900 overflow-hidden block">
        {imgUrl ? (
          <img
            src={imgUrl}
            alt={vehicle.title}
            width={800}
            height={600}
            decoding="async"
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : undefined}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-zinc-500 text-sm">
            Sin fotografía
          </div>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm ${statusMeta.tone}`}>
            {statusMeta.label}
          </span>
          {vehicle.isArmored && (
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-obsidian/90 text-autospot border border-autospot/40">
              Blindado
            </span>
          )}
        </div>

        {vehicle.spotCertified && (
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 bg-obsidian/90 backdrop-blur-sm text-white text-[11px] font-semibold px-2.5 py-1 rounded-full border border-white/15">
            <ShieldCheck className="w-3.5 h-3.5 text-autospot" />
            Certified
          </span>
        )}
      </Link>

      <div className="p-5 flex-1 flex flex-col">
        <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">
          {brandName} {catName ? `• ${catName}` : ''}
        </div>

        <Link href={`/vehiculos/${vehicle.slug}`} className="block">
          <h3 className="font-display font-bold text-lg text-obsidian group-hover:text-zinc-700 transition-colors line-clamp-1">
            {vehicle.title}
          </h3>
        </Link>

        <div className="grid grid-cols-2 gap-y-2 gap-x-3 mt-4 pt-4 border-t border-zinc-100 text-xs text-zinc-600">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span className="tabular-nums font-medium">{vehicle.year}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Gauge className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span className="tabular-nums font-medium">
              {Number(vehicle.mileageKm).toLocaleString('en-US')} km
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Settings2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span className="truncate">{TRANSMISSION_LABELS[vehicle.transmission] || vehicle.transmission}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Fuel className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span className="truncate">{FUEL_LABELS[vehicle.fuelType] || vehicle.fuelType}</span>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-zinc-100 flex items-end justify-between gap-2">
          <div>
            <div className="font-display font-extrabold text-xl text-obsidian tabular-nums">
              {prices.primary}
            </div>
            <div className="text-[11px] text-zinc-500 tabular-nums">{prices.secondary}</div>
          </div>

          <Link
            href={`/vehiculos/${vehicle.slug}`}
            className="inline-flex items-center justify-center bg-obsidian hover:bg-autospot text-white hover:text-obsidian font-semibold text-xs px-4 py-2.5 rounded-xl transition-colors shrink-0"
          >
            Ver Ficha
          </Link>
        </div>
      </div>
    </article>
  )
}
