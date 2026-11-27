import Link from 'next/link'
import {
  ArrowRight,
  Award,
  FileCheck,
  Landmark,
  Percent,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import {
  getHomePage,
  getInventoryFilterOptions,
  getPayloadClient,
} from '@/lib/payload'
import { QuickSearchBar } from '@/components/vehicles/QuickSearchBar'
import { VehicleCard, type VehicleCardData } from '@/components/vehicles/VehicleCard'

export const dynamic = 'force-dynamic'

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  shield: ShieldCheck,
  award: Award,
  percent: Percent,
  landmark: Landmark,
  'file-check': FileCheck,
  zap: Zap,
}

export default async function HomePageRoute() {
  const payload = await getPayloadClient()
  const [home, { brands, categories }, featuredRes, partnersRes] = await Promise.all([
    getHomePage(),
    getInventoryFilterOptions(),
    payload.find({
      collection: 'vehicles',
      where: { featured: { equals: true } },
      depth: 2,
      limit: 6,
      sort: '-createdAt',
    }),
    payload.find({
      collection: 'financing-partners',
      where: { active: { equals: true } },
      sort: 'sortOrder',
      limit: 6,
    }),
  ])

  const heroMediaUrl =
    typeof home.heroImage === 'object' && home.heroImage !== null
      ? home.heroImage.url
      : null

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-obsidian text-white overflow-hidden">
        {heroMediaUrl && (
          <img
            src={heroMediaUrl}
            alt="Showroom Auto Spot GT"
            className="absolute inset-0 w-full h-full object-cover opacity-40"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/70 to-obsidian/40" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 lg:pt-24 lg:pb-24 space-y-10">
          <div className="max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-2 bg-autospot/15 border border-autospot/40 text-autospot text-xs font-bold uppercase tracking-widest px-3.5 py-1.5 rounded-full">
              {home.heroYearsBadge || 'MÁS DE 50 AÑOS DE TRAYECTORIA'}
            </span>
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-6xl leading-[1.08] tracking-tight">
              {home.heroHeadline ||
                'Vehículos certificados con respaldo, financiamiento y garantía real.'}
            </h1>
            <p className="text-base sm:text-lg text-zinc-300 max-w-2xl leading-relaxed">
              {home.heroSubheadline ||
                'Explora nuestro inventario seleccionado en Ciudad de Guatemala. Compra segura, avalúo sin costo y precios en USD o Quetzales.'}
            </p>
          </div>

          <QuickSearchBar
            brands={brands.map((b) => ({ name: b.name, slug: b.slug }))}
            categories={categories.map((c) => ({ name: c.name, slug: c.slug }))}
          />
        </div>
      </section>

      {/* Nuevo Ingreso */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
              Selección destacada
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-obsidian mt-1">
              Nuevo Ingreso
            </h2>
          </div>

          <Link
            href="/vehiculos"
            className="inline-flex items-center gap-2 bg-obsidian hover:bg-autospot text-white hover:text-obsidian font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors w-fit"
          >
            Ver todo el inventario
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredRes.docs.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle as unknown as VehicleCardData}
            />
          ))}
        </div>
      </section>

      {/* Marcas clickeables */}
      <section className="bg-white border-y border-zinc-200/80 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-6">
            <h2 className="font-display font-bold text-lg text-obsidian">
              Explora por marca
            </h2>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {brands
              .filter((b) => b.featuredInCarousel)
              .map((brand) => (
                <Link
                  key={brand.id}
                  href={`/vehiculos?marca=${brand.slug}`}
                  className="px-5 py-2.5 rounded-xl bg-zinc-100 hover:bg-autospot text-obsidian font-display font-bold text-sm transition-colors border border-zinc-200/70"
                >
                  {brand.name}
                </Link>
              ))}
          </div>
        </div>
      </section>

      {/* Sobre Nosotros + Banner Vender */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 bg-white rounded-3xl p-8 sm:p-10 border border-zinc-200/80 shadow-sm flex flex-col justify-center">
          <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
            Sobre Nosotros
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-obsidian mt-2">
            {home.aboutTitle}
          </h2>
          <p className="text-zinc-600 mt-4 leading-relaxed">{home.aboutText}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/talleres-rodas"
              className="text-sm font-semibold text-obsidian underline underline-offset-4 hover:text-zinc-600"
            >
              Conocer Talleres Rodas
            </Link>
            <span className="text-zinc-300">•</span>
            <Link
              href="/contacto"
              className="text-sm font-semibold text-obsidian underline underline-offset-4 hover:text-zinc-600"
            >
              Visitar Showroom Zona 13
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5 bg-obsidian text-white rounded-3xl p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="space-y-3 relative z-10">
            <span className="inline-block bg-autospot text-obsidian text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full">
              Compra directa &amp; Consignación
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl">
              {home.sellBannerTitle}
            </h2>
            <p className="text-zinc-300 text-sm leading-relaxed">
              {home.sellBannerSubtitle}
            </p>
          </div>
          <div className="pt-8 relative z-10">
            <Link
              href="/vender-vehiculo"
              className="inline-flex items-center gap-2 bg-autospot hover:bg-autospot-hover text-obsidian font-bold text-sm px-6 py-3.5 rounded-xl transition-colors"
            >
              Vender mi vehículo
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ¿Por qué elegirnos? */}
      <section className="bg-obsidian text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-autospot">
              Respaldo Auto Spot
            </span>
            <h2 className="font-display font-extrabold text-3xl mt-2">
              ¿Por qué elegirnos?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(home.valueProps || []).map((prop, idx) => {
              const Icon = ICON_MAP[prop.icon || 'shield'] || ShieldCheck
              return (
                <div
                  key={prop.id || idx}
                  className="bg-carbon border border-white/10 rounded-2xl p-6 hover:border-autospot/50 transition-colors"
                >
                  <div className="w-11 h-11 rounded-xl bg-autospot/15 text-autospot flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-lg text-white">{prop.title}</h3>
                  <p className="text-sm text-zinc-400 mt-2 leading-relaxed">{prop.description}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Entidades de Financiamiento */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display font-extrabold text-2xl text-obsidian">
              Financiamiento con las mejores entidades
            </h2>
            <p className="text-sm text-zinc-600 mt-1">
              Calcula tu cuota mensual o pre-califica en línea sin complicaciones.
            </p>
          </div>
          <Link
            href="/financiamiento"
            className="inline-flex items-center gap-2 text-sm font-bold text-obsidian hover:underline"
          >
            Ver requisitos y calculadora
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {partnersRes.docs.map((p) => (
            <Link
              key={p.id}
              href="/financiamiento"
              className="bg-white border border-zinc-200 rounded-2xl p-5 hover:border-obsidian transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="font-display font-bold text-base text-obsidian">{p.name}</div>
                {p.subtitle && <div className="text-xs text-zinc-500 mt-0.5">{p.subtitle}</div>}
              </div>
              {p.badgeText && (
                <span className="mt-3 inline-block bg-autospot/20 text-obsidian text-[11px] font-bold px-2.5 py-1 rounded-full w-fit">
                  {p.badgeText}
                </span>
              )}
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
