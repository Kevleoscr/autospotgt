import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import {
  CheckCircle2,
  FileDown,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react'
import { getPayloadClient, getSiteSettings } from '@/lib/payload'
import { convertPrice, formatCurrency, type CurrencyCode } from '@/lib/currency'
import {
  DRIVETRAIN_LABELS,
  FUEL_LABELS,
  ORIGIN_LABELS,
  STATUS_LABELS,
  TRANSMISSION_LABELS,
  buildWhatsAppUrl,
} from '@/lib/labels'
import { VehicleGallery, type GalleryItem } from '@/components/vehicles/VehicleGallery'
import { FinancingCalculator } from '@/components/vehicles/FinancingCalculator'
import { ShareButton } from '@/components/vehicles/ShareButton'
import { LeadForm } from '@/components/forms/LeadForm'
import { VehicleCard, type VehicleCardData } from '@/components/vehicles/VehicleCard'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'vehicles',
    where: { slug: { equals: slug } },
    limit: 1,
  })
  const v = res.docs[0]
  if (!v) return { title: 'Vehículo no encontrado' }
  return {
    title: `${v.title} (${v.year})`,
    description:
      v.description ||
      `${v.title} ${v.year} con ${Number(v.mileageKm).toLocaleString('en-US')} km en Auto Spot GT.`,
  }
}

export default async function VehicleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const payload = await getPayloadClient()
  const settings = await getSiteSettings()

  const res = await payload.find({
    collection: 'vehicles',
    where: { slug: { equals: slug } },
    depth: 2,
    limit: 1,
  })
  const vehicle = res.docs[0]
  if (!vehicle) notFound()

  const brandObj =
    typeof vehicle.brand === 'object' && vehicle.brand !== null ? vehicle.brand : null
  const catObj =
    typeof vehicle.category === 'object' && vehicle.category !== null ? vehicle.category : null

  const relatedRes = await payload.find({
    collection: 'vehicles',
    where: {
      and: [
        { id: { not_equals: vehicle.id } },
        ...(catObj ? [{ category: { equals: catObj.id } }] : []),
      ],
    },
    depth: 2,
    limit: 3,
  })

  const galleryItems: GalleryItem[] = []
  if (typeof vehicle.primaryImage === 'object' && vehicle.primaryImage?.url) {
    galleryItems.push({ url: vehicle.primaryImage.url, alt: vehicle.title })
  }
  if (Array.isArray(vehicle.gallery)) {
    for (const g of vehicle.gallery) {
      if (typeof g.image === 'object' && g.image?.url) {
        galleryItems.push({
          url: g.image.url,
          alt: g.caption || vehicle.title,
        })
      }
    }
  }

  const baseCur = (vehicle.currency as CurrencyCode) || 'USD'
  const otherCur: CurrencyCode = baseCur === 'USD' ? 'GTQ' : 'USD'
  const basePriceStr = formatCurrency(Number(vehicle.priceAmount), baseCur)
  const altPriceStr = formatCurrency(
    convertPrice(Number(vehicle.priceAmount), baseCur, otherCur, settings.usdToGtqRate),
    otherCur,
  )

  const statusMeta = STATUS_LABELS[vehicle.status] || STATUS_LABELS.disponible
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    `Hola Auto Spot GT, me interesa el ${vehicle.title} (${vehicle.year}) publicado en ${basePriceStr}${vehicle.stockCode ? ` [Código ${vehicle.stockCode}]` : ''}. ¿Está disponible para verlo?`,
  )

  // Solo especificaciones reales con valor (cero viñetas vacías o falsas)
  const specs: Array<{ label: string; value: string }> = [
    { label: 'Año', value: String(vehicle.year) },
    { label: 'Kilometraje', value: `${Number(vehicle.mileageKm).toLocaleString('en-US')} km` },
    {
      label: 'Transmisión',
      value: TRANSMISSION_LABELS[vehicle.transmission] || vehicle.transmission,
    },
    { label: 'Combustible', value: FUEL_LABELS[vehicle.fuelType] || vehicle.fuelType },
  ]
  if (vehicle.drivetrain) {
    specs.push({
      label: 'Tracción',
      value: DRIVETRAIN_LABELS[vehicle.drivetrain] || vehicle.drivetrain,
    })
  }
  if (vehicle.engine) specs.push({ label: 'Motor', value: vehicle.engine })
  if (vehicle.horsepower) specs.push({ label: 'Potencia', value: vehicle.horsepower })
  if (vehicle.origin) {
    specs.push({
      label: 'Procedencia',
      value: ORIGIN_LABELS[vehicle.origin] || vehicle.origin,
    })
  }
  if (vehicle.exteriorColor) specs.push({ label: 'Color exterior', value: vehicle.exteriorColor })
  if (vehicle.interiorColor) specs.push({ label: 'Color interior', value: vehicle.interiorColor })
  if (vehicle.wheels) specs.push({ label: 'Aros', value: vehicle.wheels })
  if (vehicle.isArmored) {
    specs.push({
      label: 'Blindaje',
      value: vehicle.armorLevel || 'Blindaje certificado',
    })
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Breadcrumb */}
      <nav className="text-xs text-zinc-500 flex items-center gap-2">
        <Link href="/" className="hover:text-obsidian">Inicio</Link>
        <span>/</span>
        <Link href="/vehiculos" className="hover:text-obsidian">Inventario</Link>
        <span>/</span>
        <span className="text-obsidian font-semibold truncate">{vehicle.title}</span>
      </nav>

      {/* Top Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-8">
          <VehicleGallery items={galleryItems} />

          {/* Descripción & Equipamiento */}
          {vehicle.description && (
            <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-sm space-y-3">
              <h2 className="font-display font-bold text-xl text-obsidian">
                Descripción del vehículo
              </h2>
              <p className="text-zinc-600 leading-relaxed text-sm sm:text-base">
                {vehicle.description}
              </p>
            </div>
          )}

          {/* Especificaciones limpias */}
          <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-sm space-y-4">
            <h2 className="font-display font-bold text-xl text-obsidian">
              Especificaciones técnicas
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {specs.map((spec) => (
                <div
                  key={spec.label}
                  className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-zinc-50 border border-zinc-100 text-sm"
                >
                  <span className="text-zinc-500 font-medium">{spec.label}</span>
                  <span className="font-semibold text-obsidian text-right">{spec.value}</span>
                </div>
              ))}
            </div>
          </div>

          {Array.isArray(vehicle.highlights) && vehicle.highlights.length > 0 && (
            <div className="bg-white rounded-2xl p-6 border border-zinc-200/80 shadow-sm space-y-4">
              <h2 className="font-display font-bold text-xl text-obsidian">
                Equipamiento destacado
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {vehicle.highlights.map((h, i) => (
                  <li key={h.id || i} className="flex items-center gap-2.5 text-sm text-zinc-700">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{h.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Calculadora funcional */}
          {vehicle.financingAvailable && (
            <FinancingCalculator
              initialPrice={Number(vehicle.priceAmount)}
              initialCurrency={baseCur}
              defaultRate={settings.defaultInterestRate}
              defaultDownPayment={settings.defaultDownPaymentPercent}
              title={`Calcular cuotas para ${vehicle.title}`}
            />
          )}
        </div>

        {/* Columna derecha de conversión */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
          <div className="bg-white rounded-2xl p-6 border border-zinc-200 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${statusMeta.tone}`}>
                {statusMeta.label}
              </span>
              {vehicle.spotCertified && (
                <span className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full bg-obsidian text-autospot">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Auto Spot Certified
                </span>
              )}
              {vehicle.stockCode && (
                <span className="text-xs font-semibold text-zinc-500 ml-auto">
                  Ref. {vehicle.stockCode}
                </span>
              )}
            </div>

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                {brandObj?.name} {catObj ? `• ${catObj.name}` : ''} • {vehicle.year}
              </div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-obsidian mt-1">
                {vehicle.title}
              </h1>
            </div>

            <div className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80">
              <div className="text-xs text-zinc-500 font-medium">Precio de contado</div>
              <div className="font-display font-extrabold text-3xl text-obsidian tabular-nums mt-0.5">
                {basePriceStr}
              </div>
              <div className="text-xs text-zinc-500 mt-1 tabular-nums">
                Equivalente aprox.: <strong className="text-obsidian">{altPriceStr}</strong>{' '}
                (T.C. Q{settings.usdToGtqRate.toFixed(2)})
              </div>
              {vehicle.priceNote && (
                <div className="text-xs font-semibold text-emerald-700 mt-2">
                  {vehicle.priceNote}
                </div>
              )}
            </div>

            <div className="space-y-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-sm py-3.5 px-5 rounded-xl transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                Consultar por WhatsApp
              </a>

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={`/api/vehicles/${vehicle.slug}/pdf`}
                  className="inline-flex items-center justify-center gap-2 bg-obsidian hover:bg-zinc-800 text-white font-semibold text-sm py-3 px-4 rounded-xl transition-colors"
                >
                  <FileDown className="w-4 h-4 text-autospot" />
                  Ficha PDF
                </a>
                <ShareButton title={vehicle.title} />
              </div>
            </div>
          </div>

          <LeadForm
            leadType="consulta_vehiculo"
            title="Agendar cita o solicitar información"
            subtitle="Recibe atención personalizada de un asesor en Zona 13."
            submitLabel="Solicitar cita / información"
            vehicleId={String(vehicle.id)}
            vehicleTitle={`${vehicle.title} (${vehicle.year})`}
            sourcePath={`/vehiculos/${vehicle.slug}`}
          />
        </div>
      </div>

      {/* Vehículos similares */}
      {relatedRes.docs.length > 0 && (
        <section className="pt-6 border-t border-zinc-200 space-y-6">
          <h2 className="font-display font-extrabold text-2xl text-obsidian">
            Vehículos similares
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedRes.docs.map((item) => (
              <VehicleCard
                key={item.id}
                vehicle={item as unknown as VehicleCardData}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
