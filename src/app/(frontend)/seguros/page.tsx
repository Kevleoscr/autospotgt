import { ShieldCheck } from 'lucide-react'
import { getPayloadClient } from '@/lib/payload'
import { LeadForm } from '@/components/forms/LeadForm'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Seguros Vehiculares',
  description: 'Cotiza el seguro de tu vehículo con las principales aseguradoras de Guatemala.',
}

export default async function SegurosPage() {
  const payload = await getPayloadClient()
  const insurersRes = await payload.find({
    collection: 'insurance-partners',
    where: { active: { equals: true } },
    sort: 'sortOrder',
    limit: 12,
  })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
          Protección Vehicular
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-obsidian">
          Seguros con respaldo en toda Guatemala
        </h1>
        <p className="text-zinc-600 leading-relaxed">
          Comparamos opciones entre nuestras aseguradoras aliadas para ofrecerte la mejor
          cobertura todo riesgo, asistencia vial 24/7 y tarifa preferencial.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {insurersRes.docs.map((ins) => (
          <div
            key={ins.id}
            className="bg-white rounded-2xl p-6 border border-zinc-200 shadow-sm space-y-2"
          >
            <div className="w-10 h-10 rounded-xl bg-autospot/20 text-obsidian flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="font-display font-bold text-lg text-obsidian">{ins.name}</h2>
            {ins.description && (
              <p className="text-sm text-zinc-600 leading-relaxed">{ins.description}</p>
            )}
          </div>
        ))}
      </div>

      <div className="max-w-4xl">
        <LeadForm
          leadType="seguro"
          title="Cotizador de Seguro"
          subtitle="Completa los datos de tu vehículo y recibe tu comparativa sin compromiso."
          submitLabel="Cotizar mi seguro"
          sourcePath="/seguros"
        />
      </div>
    </div>
  )
}
