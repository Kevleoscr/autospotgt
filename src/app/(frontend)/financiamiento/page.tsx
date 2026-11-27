import { getPayloadClient, getSiteSettings } from '@/lib/payload'
import { FinancingCalculator } from '@/components/vehicles/FinancingCalculator'
import { PartnerAccordion } from '@/components/financing/PartnerAccordion'
import { LeadForm } from '@/components/forms/LeadForm'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Financiamiento Automotriz',
  description:
    'Financiamiento con Banco G&T Continental, Banco Industrial, BAM Credi-Auto y SPOT Finance con Visa en Cuotas.',
}

export default async function FinanciamientoPage() {
  const payload = await getPayloadClient()
  const [settings, partnersRes] = await Promise.all([
    getSiteSettings(),
    payload.find({
      collection: 'financing-partners',
      where: { active: { equals: true } },
      sort: 'sortOrder',
      limit: 10,
    }),
  ])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
          Opciones Bancarias &amp; SPOT Finance
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-obsidian">
          Financiamiento a tu medida
        </h1>
        <p className="text-zinc-600 leading-relaxed">
          Trabajamos con las principales instituciones financieras de Guatemala y contamos con
          planes propios incluyendo 3, 6, 10 y 12 Visa en Cuotas.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7">
          <FinancingCalculator
            initialPrice={40000}
            initialCurrency="USD"
            defaultRate={settings.defaultInterestRate}
            defaultDownPayment={settings.defaultDownPaymentPercent}
            title="Simulador de Cuotas"
          />
        </div>
        <div className="lg:col-span-5">
          <LeadForm
            leadType="financiamiento"
            title="Pre-calificación en línea"
            subtitle="Envíanos tus datos y un asesor te prepara tu cotización bancaria."
            submitLabel="Solicitar pre-calificación"
            financingPartners={partnersRes.docs.map((p) => ({ name: p.name }))}
            sourcePath="/financiamiento"
          />
        </div>
      </div>

      <section className="space-y-6">
        <h2 className="font-display font-extrabold text-2xl text-obsidian">
          Entidades y requisitos
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {partnersRes.docs.map((partner) => (
            <div
              key={partner.id}
              className="bg-white rounded-2xl p-6 border border-zinc-200 shadow-sm space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-xl text-obsidian">
                    {partner.name}
                  </h3>
                  {partner.subtitle && (
                    <p className="text-sm text-zinc-500">{partner.subtitle}</p>
                  )}
                </div>
                {partner.badgeText && (
                  <span className="bg-autospot text-obsidian text-xs font-bold px-3 py-1 rounded-full shrink-0">
                    {partner.badgeText}
                  </span>
                )}
              </div>

              <PartnerAccordion
                sections={[
                  {
                    label: 'Persona Individual',
                    items: (partner.individualRequirements || []).map((r) => r.item),
                  },
                  {
                    label: 'Persona Jurídica',
                    items: (partner.businessRequirements || []).map((r) => r.item),
                  },
                  {
                    label: 'Requisitos Adicionales',
                    items: (partner.additionalRequirements || []).map((r) => r.item),
                  },
                  {
                    label: 'Beneficios',
                    items: (partner.benefits || []).map((r) => r.item),
                  },
                ]}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
