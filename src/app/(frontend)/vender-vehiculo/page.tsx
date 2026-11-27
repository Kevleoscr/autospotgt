import { LeadForm } from '@/components/forms/LeadForm'

export const metadata = {
  title: 'Vender mi Vehículo',
  description:
    'Vende tu vehículo seguro, fácil, rápido y al contado o en consignación con inspección y avalúo gratis.',
}

const STEPS = [
  { num: '01', title: 'Cita en Auto Spot', desc: 'Agenda tu visita o envíanos los datos iniciales en línea.' },
  { num: '02', title: 'Inspección Gratuita', desc: 'Evaluación técnica y estética profesional en Talleres Rodas.' },
  { num: '03', title: 'Post Inspección', desc: 'Recibe un avalúo justo y transparente según mercado real.' },
  { num: '04', title: 'Reparaciones Menores', desc: 'Si lo requiere, optimizamos detalles estéticos o mecánicos.' },
  { num: '05', title: 'Método de Venta', desc: 'Elige compra directa al contado o consignación en showroom.' },
  { num: '06', title: 'Traspaso Seguro', desc: 'Nos encargamos de toda la gestión legal y SAT.' },
  { num: '07', title: 'Recibe tu Dinero', desc: 'Pago seguro en menos de 24 horas hábiles al cerrar.' },
]

export default function VenderVehiculoPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
          Compra Directa &amp; Consignación
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-obsidian">
          Vende tu vehículo seguro, fácil y al contado
        </h1>
        <p className="text-zinc-600 leading-relaxed">
          Inspección y avalúo gratis. Proceso transparente en 7 pasos con respaldo legal completo.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STEPS.map((step) => (
          <div
            key={step.num}
            className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-sm space-y-2"
          >
            <span className="inline-block font-display font-extrabold text-xs bg-autospot text-obsidian px-2.5 py-1 rounded-full">
              Paso {step.num}
            </span>
            <h2 className="font-display font-bold text-base text-obsidian">{step.title}</h2>
            <p className="text-xs text-zinc-600 leading-relaxed">{step.desc}</p>
          </div>
        ))}
      </div>

      <div className="max-w-4xl">
        <LeadForm
          leadType="vender_vehiculo"
          title="Cotiza o agenda el avalúo de tu vehículo"
          subtitle="Puedes indicar tu precio esperado y adjuntar hasta 4 fotografías."
          submitLabel="Enviar vehículo para avalúo"
          sourcePath="/vender-vehiculo"
        />
      </div>
    </div>
  )
}
