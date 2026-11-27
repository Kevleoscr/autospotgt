import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getServicesContent } from '@/lib/payload'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Servicios Integrales',
  description:
    'Inspección vehicular SPOT Certify, compra directa de vehículos e importación y exportación desde EE. UU. y Europa.',
}

export default async function ServiciosPage() {
  const content = await getServicesContent()

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
          Soluciones Auto Spot GT
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-obsidian">
          Servicios automotrices integrales
        </h1>
        <p className="text-zinc-600 leading-relaxed">
          Acompañamiento completo antes, durante y después de comprar, vender o importar tu vehículo.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {(content.servicesList || []).map((svc, idx) => (
          <div
            key={svc.id || idx}
            className="bg-white rounded-2xl p-7 border border-zinc-200 shadow-sm flex flex-col justify-between space-y-6"
          >
            <div className="space-y-3">
              {svc.badge && (
                <span className="inline-block bg-autospot/20 text-obsidian text-xs font-bold px-3 py-1 rounded-full">
                  {svc.badge}
                </span>
              )}
              <h2 className="font-display font-bold text-xl text-obsidian">{svc.title}</h2>
              <p className="text-sm text-zinc-600 leading-relaxed">{svc.description}</p>
            </div>

            <Link
              href={svc.ctaHref || '/contacto'}
              className="inline-flex items-center justify-center gap-2 bg-obsidian hover:bg-autospot text-white hover:text-obsidian font-semibold text-sm py-3 px-4 rounded-xl transition-colors"
            >
              {svc.ctaLabel}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ))}
      </div>
    </div>
  )
}
