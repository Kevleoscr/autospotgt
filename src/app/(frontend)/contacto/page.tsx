import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { getSiteSettings } from '@/lib/payload'
import { LeadForm } from '@/components/forms/LeadForm'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Contacto y Ubicación',
  description:
    'Visítanos en 15 av. 5-51 zona 13, Ciudad de Guatemala. Teléfono (+502) 2270-0029.',
}

export default async function ContactoPage() {
  const settings = await getSiteSettings()
  const mapQuery = encodeURIComponent(settings.googleMapsQueryShowroom)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">
          Showroom Zona 13
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-obsidian">
          Contáctanos
        </h1>
        <p className="text-zinc-600 leading-relaxed">
          Agenda tu cita, solicita información de cualquier unidad o visítanos directamente en
          nuestro showroom.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-obsidian text-white rounded-2xl p-7 space-y-5">
            <h2 className="font-display font-bold text-xl text-autospot">
              Información de Contacto
            </h2>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-autospot shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-autospot shrink-0" />
                <a
                  href={`tel:${settings.phoneMain.replace(/[^+\d]/g, '')}`}
                  className="hover:text-autospot"
                >
                  {settings.phoneMain}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-autospot shrink-0" />
                <a href={`mailto:${settings.email}`} className="hover:text-autospot">
                  {settings.email}
                </a>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-autospot shrink-0 mt-0.5" />
                <div className="text-zinc-300">
                  <div>{settings.hoursWeekdays}</div>
                  <div>{settings.hoursSaturday}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <LeadForm
            leadType="contacto"
            title="Envíanos un mensaje"
            subtitle="Responderemos a tu consulta en el menor tiempo posible."
            submitLabel="Enviar mensaje"
            sourcePath="/contacto"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
        <iframe
          title="Ubicación Auto Spot GT Zona 13"
          src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
          className="w-full h-[380px] border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </div>
  )
}
