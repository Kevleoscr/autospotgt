import { Mail, PackageCheck, Phone } from 'lucide-react'
import { getServicesContent } from '@/lib/payload'
import { LeadForm } from '@/components/forms/LeadForm'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Repuestos — InParts',
  description:
    'Repuestos locales e importados desde EE. UU. y Europa. Opciones originales, OEM y 3A en Guatemala.',
}

export default async function RepuestosPage() {
  const content = await getServicesContent()
  const partsPhone = content.partsPhone || '(+502) 5528-5850'
  const partsEmail = content.partsEmail || 'info@autospotgt.com'

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="max-w-3xl space-y-3">
        <span className="inline-block bg-autospot text-obsidian text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full">
          División InParts
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-obsidian">
          {content.partsHeadline}
        </h1>
        <p className="text-zinc-600 leading-relaxed">{content.partsDescription}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {(content.partsHighlights || []).map((item, idx) => (
          <div
            key={item.id || idx}
            className="bg-white rounded-2xl p-6 border border-zinc-200 shadow-sm space-y-2"
          >
            <PackageCheck className="w-6 h-6 text-autospot" />
            <h2 className="font-display font-bold text-lg text-obsidian">{item.title}</h2>
            <p className="text-sm text-zinc-600">{item.description}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 bg-obsidian text-white rounded-2xl p-7 space-y-5">
          <h2 className="font-display font-bold text-xl text-autospot">
            Atención directa de Repuestos
          </h2>
          <div className="space-y-3 text-sm">
            <a
              href={`tel:${partsPhone.replace(/[^+\d]/g, '')}`}
              className="flex items-center gap-2.5 hover:text-autospot transition-colors"
            >
              <Phone className="w-4 h-4 text-autospot" />
              {partsPhone}
            </a>
            <a
              href={`mailto:${partsEmail}`}
              className="flex items-center gap-2.5 hover:text-autospot transition-colors"
            >
              <Mail className="w-4 h-4 text-autospot" />
              {partsEmail}
            </a>
          </div>
          <p className="text-xs text-zinc-400">
            Para cotizaciones exactas te recomendamos incluir el número de VIN o chasis en tu mensaje.
          </p>
        </div>

        <div className="lg:col-span-8">
          <LeadForm
            leadType="repuestos"
            title="Cotizar repuesto"
            subtitle="Indícanos marca, modelo, año y número de VIN si lo tienes disponible."
            submitLabel="Solicitar cotización de repuesto"
            sourcePath="/repuestos"
          />
        </div>
      </div>
    </div>
  )
}
