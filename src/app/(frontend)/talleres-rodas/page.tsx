import { Wrench } from 'lucide-react'
import { getServicesContent, getSiteSettings } from '@/lib/payload'
import { LeadForm } from '@/components/forms/LeadForm'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Talleres Rodas',
  description:
    'Mecánica en general, enderezado y pintura, detailing, PPF, reparación de aros y mantenimiento preventivo.',
}

export default async function TalleresRodasPage() {
  const [content, settings] = await Promise.all([getServicesContent(), getSiteSettings()])
  const mapQuery = encodeURIComponent(settings.googleMapsQueryWorkshop || 'Talleres Rodas, Guatemala')

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
          Centro de Servicio Automotriz
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-obsidian">
          Talleres Rodas
        </h1>
        <p className="text-zinc-600 leading-relaxed">
          Mantenimiento preventivo, mecánica especializada y estética automotriz de alto nivel.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-obsidian text-white rounded-2xl p-7 space-y-2">
          <h2 className="font-display font-bold text-lg text-autospot">Nuestra Misión</h2>
          <p className="text-sm text-zinc-300 leading-relaxed">{content.mission}</p>
        </div>
        <div className="bg-white rounded-2xl p-7 border border-zinc-200 space-y-2">
          <h2 className="font-display font-bold text-lg text-obsidian">Nuestra Visión</h2>
          <p className="text-sm text-zinc-600 leading-relaxed">{content.vision}</p>
        </div>
      </div>

      <section className="space-y-6">
        <h2 className="font-display font-extrabold text-2xl text-obsidian">
          Servicios del Taller
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {(content.workshopServices || []).map((svc, idx) => (
            <div
              key={svc.id || idx}
              className="bg-white rounded-2xl p-6 border border-zinc-200 shadow-sm space-y-2"
            >
              <div className="w-10 h-10 rounded-xl bg-autospot/20 text-obsidian flex items-center justify-center">
                <Wrench className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-lg text-obsidian">{svc.title}</h3>
              <p className="text-sm text-zinc-600 leading-relaxed">{svc.description}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6">
          <LeadForm
            leadType="taller"
            title="Agenda tu cita en Talleres Rodas"
            subtitle="Indícanos el servicio que necesitas o el modelo de tu vehículo."
            submitLabel="Solicitar cita en taller"
            sourcePath="/talleres-rodas"
          />
        </div>
        <div className="lg:col-span-6 bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
          <iframe
            title="Ubicación Talleres Rodas"
            src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
            className="w-full h-[380px] border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </div>
  )
}
